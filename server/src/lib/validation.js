import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/uploads/')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL or uploaded path' }
  )
  .nullable()
  .optional()
  .transform((v) => (v === '' ? null : v));

const optionalEmail = z
  .string()
  .trim()
  .email('Valid email address is required')
  .or(z.literal(''))
  .nullable()
  .optional()
  .transform((v) => (v === '' ? null : v));

const optionalString = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v));

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

export const serviceRequestSchema = z.object({
  customerName: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number')
    .max(30)
    .regex(/^[+\d\s()-]+$/, 'Phone number contains invalid characters'),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  serviceId: optionalString(80),
  serviceName: z.string().trim().min(2, 'Please select a service').max(160),
  description: z.string().trim().min(15, 'Please describe your project (at least 15 characters)').max(3000),
  budget: optionalString(100),
  preferredMethod: z.enum(['EMAIL', 'PHONE', 'WHATSAPP']).default('EMAIL'),
  // Optional: when present the submission creates the client's account.
  password: z.string().min(8, 'Password must be at least 8 characters').max(72).optional(),
});

export const clientLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(160),
  password: z.string().min(1, 'Please enter your password').max(72),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: optionalString(30),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

export const serviceSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  category: z.enum(['SOFTWARE', 'ACCOUNTING']),
  icon: z.string().trim().min(1).max(60).default('Code2'),
  titleEn: z.string().trim().min(2).max(160),
  titleAr: z.string().trim().min(2).max(160),
  summaryEn: z.string().trim().min(10).max(500),
  summaryAr: z.string().trim().min(10).max(500),
  descriptionEn: z.string().trim().min(10).max(5000),
  descriptionAr: z.string().trim().min(10).max(5000),
  featuresEn: z.array(z.string().trim().min(1)).default([]),
  featuresAr: z.array(z.string().trim().min(1)).default([]),
  deliverablesEn: z.array(z.string().trim().min(1)).default([]),
  deliverablesAr: z.array(z.string().trim().min(1)).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  titleEn: z.string().trim().min(2).max(180),
  titleAr: z.string().trim().min(2).max(180),
  category: z.string().trim().min(2).max(80),
  categoryLabelEn: z.string().trim().min(2).max(100),
  categoryLabelAr: z.string().trim().min(2).max(100),
  summaryEn: z.string().trim().min(10).max(600),
  summaryAr: z.string().trim().min(10).max(600),
  detailsEn: z.string().trim().min(10).max(8000),
  detailsAr: z.string().trim().min(10).max(8000),
  imageUrl: optionalUrl,
  technologies: z.array(z.string().trim().min(1)).default([]),
  demoUrl: optionalUrl,
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  completedAt: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const teamMemberSchema = z.object({
  nameEn: z.string().trim().min(2).max(140),
  nameAr: z.string().trim().min(2).max(140),
  roleEn: z.string().trim().min(2).max(140),
  roleAr: z.string().trim().min(2).max(140),
  bioEn: optionalString(1500),
  bioAr: optionalString(1500),
  imageUrl: optionalUrl,
  email: optionalEmail,
  linkedinUrl: optionalUrl,
  department: optionalString(100),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const testimonialSchema = z.object({
  authorNameEn: z.string().trim().min(2).max(120),
  authorNameAr: z.string().trim().min(2).max(120),
  roleEn: optionalString(120),
  roleAr: optionalString(120),
  companyEn: optionalString(140),
  companyAr: optionalString(140),
  quoteEn: z.string().trim().min(10).max(1500),
  quoteAr: z.string().trim().min(10).max(1500),
  rating: z.number().int().min(1).max(5).default(5),
  published: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const updateRequestStatusSchema = z.object({
  status: z.enum(['NEW', 'IN_REVIEW', 'CONTACTED', 'QUOTED', 'REPLIED', 'CLOSED']),
  internalNotes: optionalString(2000),
});

export const updateMessageStatusSchema = z.object({
  status: z.enum(['UNREAD', 'READ', 'REPLIED', 'ARCHIVED']),
});

export const siteSettingSchema = z.object({
  companyName: z.string().trim().min(1).max(120),
  taglineEn: z.string().trim().min(1).max(200),
  taglineAr: z.string().trim().min(1).max(200),
  email: optionalEmail,
  phone: optionalString(40),
  whatsapp: optionalString(40),
  addressEn: optionalString(300),
  addressAr: optionalString(300),
  workingHoursEn: optionalString(200),
  workingHoursAr: optionalString(200),
  linkedinUrl: optionalUrl,
  githubUrl: optionalUrl,
  xUrl: optionalUrl,
  facebookUrl: optionalUrl,
  instagramUrl: optionalUrl,
  seoTitleEn: z.string().trim().min(1).max(180),
  seoTitleAr: z.string().trim().min(1).max(180),
  seoDescriptionEn: z.string().trim().min(1).max(400),
  seoDescriptionAr: z.string().trim().min(1).max(400),
  yearsExperience: optionalString(40),
  clientsServed: optionalString(40),
  projectsDelivered: optionalString(40),
  responseTimeTarget: optionalString(40),
});

export const contentBlockUpdateSchema = z.object({
  blocks: z.array(
    z.object({
      key: z.string().trim().min(1).max(120),
      section: z.string().trim().min(1).max(60).optional(),
      label: z.string().trim().min(1).max(160).optional(),
      valueEn: z.string().trim().max(4000),
      valueAr: z.string().trim().max(4000),
    })
  ),
});
