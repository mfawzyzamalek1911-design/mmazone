import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { signClientToken } from '../middleware/auth.js';
import rateLimit from 'express-rate-limit';
import { prisma } from '../lib/prisma.js';
import { contactMessageSchema, serviceRequestSchema } from '../lib/validation.js';
import { notifyServiceRequest, sendCustomerAck } from '../lib/mailer.js';

const router = Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please wait a few minutes and try again.' },
});

// Aggregated public bootstrap payload (settings, content blocks, live counts)
router.get('/site', async (_req, res, next) => {
  try {
    const [settings, contentBlocks, softwareCount, accountingCount, projectCount, teamCount] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { id: 'default' } }),
      prisma.contentBlock.findMany({ orderBy: { key: 'asc' } }),
      prisma.service.count({ where: { category: 'SOFTWARE', published: true } }),
      prisma.service.count({ where: { category: 'ACCOUNTING', published: true } }),
      prisma.project.count({ where: { published: true } }),
      prisma.teamMember.count({ where: { published: true } }),
    ]);

    const content = contentBlocks.reduce((acc, item) => {
      acc[item.key] = { en: item.valueEn, ar: item.valueAr };
      return acc;
    }, {});

    res.json({
      settings,
      content,
      stats: {
        softwareServices: softwareCount,
        accountingServices: accountingCount,
        totalServices: softwareCount + accountingCount,
        publishedProjects: projectCount,
        teamMembers: teamCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Public services list
router.get('/services', async (req, res, next) => {
  try {
    const { category, featured } = req.query;
    const where = { published: true };
    if (category === 'SOFTWARE' || category === 'ACCOUNTING') {
      where.category = category;
    }
    if (featured === 'true') {
      where.featured = true;
    }

    const services = await prisma.service.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

// Single service by slug
router.get('/services/:slug', async (req, res, next) => {
  try {
    const service = await prisma.service.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!service) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

// Public projects portfolio
router.get('/projects', async (req, res, next) => {
  try {
    const { category, featured, q } = req.query;
    const where = { published: true };
    if (category && category !== 'all') {
      where.category = String(category);
    }
    if (featured === 'true') {
      where.featured = true;
    }
    if (q && String(q).trim()) {
      const search = String(q).trim();
      where.OR = [
        { titleEn: { contains: search, mode: 'insensitive' } },
        { titleAr: { contains: search, mode: 'insensitive' } },
        { summaryEn: { contains: search, mode: 'insensitive' } },
        { summaryAr: { contains: search, mode: 'insensitive' } },
        { categoryLabelEn: { contains: search, mode: 'insensitive' } },
        { categoryLabelAr: { contains: search, mode: 'insensitive' } },
      ];
    }

    const projects = await prisma.project.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

// Single project by slug
router.get('/projects/:slug', async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    res.json({ project });
  } catch (err) {
    next(err);
  }
});

// Public team members
router.get('/team', async (_req, res, next) => {
  try {
    const members = await prisma.teamMember.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json({ members });
  } catch (err) {
    next(err);
  }
});

// Public published testimonials (only real verified testimonials)
router.get('/testimonials', async (_req, res, next) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
});

// Submit a service request
router.post('/service-requests', formLimiter, async (req, res, next) => {
  try {
    const data = serviceRequestSchema.parse(req.body);
    let resolvedServiceId = null;

    if (data.serviceId) {
      const existing = await prisma.service.findUnique({ where: { id: data.serviceId }, select: { id: true } });
      if (existing) resolvedServiceId = existing.id;
    }

    const email = data.email.toLowerCase();

    // Client account: created on first submission when a password is supplied.
    // An existing account is never overwritten — the client is asked to log in.
    let client = await prisma.client.findUnique({ where: { email } });
    let clientToken = null;
    if (data.password) {
      if (client) {
        return res.status(409).json({
          error: 'ACCOUNT_EXISTS',
          message: 'هذا البريد له حساب بالفعل. سجّل الدخول لعرض طلباتك. / This email already has an account. Please log in.',
        });
      }
      const passwordHash = await bcrypt.hash(data.password, 10);
      client = await prisma.client.create({
        data: { name: data.customerName, email, phone: data.phone, passwordHash },
      });
      clientToken = signClientToken(client);
    }

    const request = await prisma.serviceRequest.create({
      data: {
        customerName: data.customerName,
        phone: data.phone,
        email,
        serviceId: resolvedServiceId,
        clientId: client ? client.id : null,
        serviceName: data.serviceName,
        description: data.description,
        budget: data.budget || null,
        preferredMethod: data.preferredMethod,
      },
      select: {
        id: true,
        refNo: true,
        serviceName: true,
        status: true,
        createdAt: true,
      },
    });

    // Route by the requested service's category: software to the developer,
    // accounting to the accountants. Recipients live in the environment.
    let service = null;
    if (resolvedServiceId) {
      service = await prisma.service.findUnique({
        where: { id: resolvedServiceId },
        select: { id: true, slug: true, category: true, titleEn: true, titleAr: true },
      });
    }
    if (!service && data.serviceName) {
      service = await prisma.service.findFirst({
        where: {
          OR: [{ titleEn: data.serviceName }, { titleAr: data.serviceName }],
        },
        select: { id: true, slug: true, category: true, titleEn: true, titleAr: true },
      });
    }

    const category = service?.category || null;
    const notified = await notifyServiceRequest({
      request: {
        ...request,
        customerName: data.customerName,
        phone: data.phone,
        email: data.email,
        description: data.description,
        budget: data.budget,
        preferredMethod: data.preferredMethod,
      },
      service,
      category,
    });

    const customerAck = await sendCustomerAck({
      request: {
        ...request,
        customerName: data.customerName,
        phone: data.phone,
        email: data.email,
        description: data.description,
      },
      service,
    });

    res.status(201).json({
      message: 'Your service request has been submitted successfully.',
      request,
      routedTo: category,
      customerAck,
      notified: notified.delivered,
      notifyChannel: notified.channel,
      notifyReason: notified.reason || null,
      clientToken,
      client: client ? { id: client.id, name: client.name, email: client.email } : null,
    });
  } catch (err) {
    next(err);
  }
});

// Submit a general contact message
router.post('/contact', formLimiter, async (req, res, next) => {
  try {
    const data = contactMessageSchema.parse(req.body);
    const contact = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone || null,
        subject: data.subject,
        message: data.message,
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      message: 'Your message has been sent successfully.',
      contact,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
