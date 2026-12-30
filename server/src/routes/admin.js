import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { uploadImage } from '../lib/upload.js';
import {
  contentBlockUpdateSchema,
  projectSchema,
  serviceSchema,
  siteSettingSchema,
  teamMemberSchema,
  testimonialSchema,
  updateMessageStatusSchema,
  updateRequestStatusSchema,
} from '../lib/validation.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

// Image upload endpoint for projects and team members
router.post('/upload', uploadImage.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select an image file to upload.' });
  }
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
});

// Dashboard overview & real DB counts
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      servicesCount,
      softwareCount,
      accountingCount,
      projectsCount,
      publishedProjectsCount,
      requestsCount,
      newRequestsCount,
      messagesCount,
      unreadMessagesCount,
      teamCount,
      testimonialsCount,
      recentRequests,
      recentMessages,
    ] = await Promise.all([
      prisma.service.count(),
      prisma.service.count({ where: { category: 'SOFTWARE' } }),
      prisma.service.count({ where: { category: 'ACCOUNTING' } }),
      prisma.project.count(),
      prisma.project.count({ where: { published: true } }),
      prisma.serviceRequest.count(),
      prisma.serviceRequest.count({ where: { status: 'NEW' } }),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: 'UNREAD' } }),
      prisma.teamMember.count(),
      prisma.testimonial.count({ where: { published: true } }),
      prisma.serviceRequest.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    ]);

    res.json({
      counts: {
        services: servicesCount,
        softwareServices: softwareCount,
        accountingServices: accountingCount,
        projects: projectsCount,
        publishedProjects: publishedProjectsCount,
        requests: requestsCount,
        newRequests: newRequestsCount,
        messages: messagesCount,
        unreadMessages: unreadMessagesCount,
        team: teamCount,
        publishedTestimonials: testimonialsCount,
      },
      recentRequests,
      recentMessages,
    });
  } catch (err) {
    next(err);
  }
});

// Services CRUD
router.get('/services', async (_req, res, next) => {
  try {
    const services = await prisma.service.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.post('/services', async (req, res, next) => {
  try {
    const data = serviceSchema.parse(req.body);
    const service = await prisma.service.create({ data });
    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
});

router.put('/services/:id', async (req, res, next) => {
  try {
    const data = serviceSchema.parse(req.body);
    const service = await prisma.service.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

router.delete('/services/:id', async (req, res, next) => {
  try {
    await prisma.service.delete({ where: { id: req.params.id } });
    res.json({ message: 'Service deleted.' });
  } catch (err) {
    next(err);
  }
});

// Projects CRUD
router.get('/projects', async (_req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

router.post('/projects', async (req, res, next) => {
  try {
    const data = projectSchema.parse(req.body);
    const project = await prisma.project.create({ data });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

router.put('/projects/:id', async (req, res, next) => {
  try {
    const data = projectSchema.parse(req.body);
    const project = await prisma.project.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ project });
  } catch (err) {
    next(err);
  }
});

router.delete('/projects/:id', async (req, res, next) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
});

// Service Requests management

// ---------------------------------------------------------------- clients ---
// Client accounts are separate from admin users. The owner can see them and set
// a new password to read out over the phone, since no mail goes to clients.
function readablePassword() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const pick = (n) =>
    Array.from({ length: n }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  return `${pick(4)}-${pick(4)}`;
}

router.get('/clients', async (_req, res, next) => {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: { select: { requests: true } },
      },
    });
    res.json({
      clients: clients.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        createdAt: c.createdAt,
        requestCount: c._count.requests,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/clients/:id/password', async (req, res, next) => {
  try {
    const client = await prisma.client.findUnique({ where: { id: req.params.id } });
    if (!client) return res.status(404).json({ error: 'Client not found.' });
    const supplied = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (supplied && supplied.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }
    const password = supplied || readablePassword();
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.client.update({ where: { id: client.id }, data: { passwordHash } });
    // The plain password is returned once, for the owner to pass on. It is never stored.
    res.json({ client: { id: client.id, email: client.email, name: client.name }, password });
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------- end clients --

router.get('/requests', async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = status && status !== 'ALL' ? { status: String(status) } : {};
    const requests = await prisma.serviceRequest.findMany({
      where,
      include: {
        service: { select: { id: true, slug: true, titleEn: true, titleAr: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ requests });
  } catch (err) {
    next(err);
  }
});

router.patch('/requests/:id', async (req, res, next) => {
  try {
    const data = updateRequestStatusSchema.parse(req.body);
    const request = await prisma.serviceRequest.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ request });
  } catch (err) {
    next(err);
  }
});

router.delete('/requests/:id', async (req, res, next) => {
  try {
    await prisma.serviceRequest.delete({ where: { id: req.params.id } });
    res.json({ message: 'Service request deleted.' });
  } catch (err) {
    next(err);
  }
});

// Team Members CRUD
router.get('/team', async (_req, res, next) => {
  try {
    const members = await prisma.teamMember.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json({ members });
  } catch (err) {
    next(err);
  }
});

router.post('/team', async (req, res, next) => {
  try {
    const data = teamMemberSchema.parse(req.body);
    const member = await prisma.teamMember.create({ data });
    res.status(201).json({ member });
  } catch (err) {
    next(err);
  }
});

router.put('/team/:id', async (req, res, next) => {
  try {
    const data = teamMemberSchema.parse(req.body);
    const member = await prisma.teamMember.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ member });
  } catch (err) {
    next(err);
  }
});

router.delete('/team/:id', async (req, res, next) => {
  try {
    await prisma.teamMember.delete({ where: { id: req.params.id } });
    res.json({ message: 'Team member deleted.' });
  } catch (err) {
    next(err);
  }
});

// Contact Messages management
router.get('/messages', async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = status && status !== 'ALL' ? { status: String(status) } : {};
    const messages = await prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.patch('/messages/:id', async (req, res, next) => {
  try {
    const data = updateMessageStatusSchema.parse(req.body);
    const message = await prisma.contactMessage.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ message });
  } catch (err) {
    next(err);
  }
});

router.delete('/messages/:id', async (req, res, next) => {
  try {
    await prisma.contactMessage.delete({ where: { id: req.params.id } });
    res.json({ message: 'Message deleted.' });
  } catch (err) {
    next(err);
  }
});

// Testimonials CRUD (only real verified testimonials should be published)
router.get('/testimonials', async (_req, res, next) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
});

router.post('/testimonials', async (req, res, next) => {
  try {
    const data = testimonialSchema.parse(req.body);
    const testimonial = await prisma.testimonial.create({ data });
    res.status(201).json({ testimonial });
  } catch (err) {
    next(err);
  }
});

router.put('/testimonials/:id', async (req, res, next) => {
  try {
    const data = testimonialSchema.parse(req.body);
    const testimonial = await prisma.testimonial.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ testimonial });
  } catch (err) {
    next(err);
  }
});

router.delete('/testimonials/:id', async (req, res, next) => {
  try {
    await prisma.testimonial.delete({ where: { id: req.params.id } });
    res.json({ message: 'Testimonial deleted.' });
  } catch (err) {
    next(err);
  }
});

// Website Settings
router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await prisma.siteSetting.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const data = siteSettingSchema.parse(req.body);
    const settings = await prisma.siteSetting.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', ...data },
    });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

// Bilingual Content Blocks CMS
router.get('/content', async (_req, res, next) => {
  try {
    const blocks = await prisma.contentBlock.findMany({
      orderBy: [{ section: 'asc' }, { key: 'asc' }],
    });
    res.json({ blocks });
  } catch (err) {
    next(err);
  }
});

router.put('/content', async (req, res, next) => {
  try {
    const { blocks } = contentBlockUpdateSchema.parse(req.body);
    const results = await prisma.$transaction(
      blocks.map((block) =>
        prisma.contentBlock.upsert({
          where: { key: block.key },
          update: {
            valueEn: block.valueEn,
            valueAr: block.valueAr,
            ...(block.label ? { label: block.label } : {}),
            ...(block.section ? { section: block.section } : {}),
          },
          create: {
            key: block.key,
            section: block.section || 'general',
            label: block.label || block.key,
            valueEn: block.valueEn,
            valueAr: block.valueAr,
          },
        })
      )
    );
    res.json({ blocks: results });
  } catch (err) {
    next(err);
  }
});

export default router;
