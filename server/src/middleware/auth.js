import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be set to a strong secret in production.');
    }
    return 'mmazone-dev-only-jwt-secret-change-in-production';
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function signClientToken(client) {
  return jwt.sign(
    { sub: client.id, email: client.email, role: 'CLIENT' },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Client sessions are their own token type. A client token never opens an admin
// route, and a client endpoint only ever reads the client id from the token.
export async function requireClient(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const payload = jwt.verify(authHeader.slice(7).trim(), getJwtSecret());
    if (payload.role !== 'CLIENT') {
      return res.status(403).json({ error: 'Client account required.' });
    }
    const client = await prisma.client.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true },
    });
    if (!client) return res.status(401).json({ error: 'Invalid or expired session.' });
    req.client = client;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }
    next(err);
  }
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (req.cookies?.mmazone_token) {
      token = req.cookies.mmazone_token;
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    if (payload.role === 'CLIENT') {
      return res.status(403).json({ error: 'Administrator access required.' });
    }
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired session.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }
    next(err);
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'EDITOR')) {
    return res.status(403).json({ error: 'Administrator access required.' });
  }
  next();
}
