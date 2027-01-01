import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { clientLoginSchema } from '../lib/validation.js';
import { requireClient, signClientToken } from '../middleware/auth.js';
import { accountLockout, clearLoginFailures, loginIpLimiter, recordLoginFailure } from '../lib/loginGuard.js';

const router = Router();

// Client-facing status wording, mapped from the admin's status set.
const CLIENT_STATUS = {
  NEW: 'NEW',
  IN_REVIEW: 'IN_PROGRESS',
  CONTACTED: 'IN_PROGRESS',
  QUOTED: 'IN_PROGRESS',
  REPLIED: 'REPLIED',
  CLOSED: 'DONE',
};

router.post('/login', loginIpLimiter, accountLockout, async (req, res, next) => {
  try {
    const data = clientLoginSchema.parse(req.body);
    const email = data.email.toLowerCase();
    const client = await prisma.client.findUnique({ where: { email } });
    if (!client) {
      recordLoginFailure(email);
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(data.password, client.passwordHash);
    if (!valid) {
      recordLoginFailure(email);
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    clearLoginFailures(email);
    res.json({
      token: signClientToken(client),
      client: { id: client.id, name: client.name, email: client.email },
    });
  } catch (err) {
    next(err);
  }
});

// Only the logged-in client's own requests. The id comes from the token, never
// from the request, so a different id in the URL cannot reach another account.
router.get('/requests', requireClient, async (req, res, next) => {
  try {
    const requests = await prisma.serviceRequest.findMany({
      where: { clientId: req.client.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        refNo: true,
        serviceName: true,
        status: true,
        description: true,
        createdAt: true,
      },
    });
    res.json({
      client: req.client,
      requests: requests.map((r) => ({
        ...r,
        clientStatus: CLIENT_STATUS[r.status] || 'NEW',
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
