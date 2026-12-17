import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Projects — mirrors the Supabase `projects` table (PROMPT.md §8).    */
/* Every read from Supabase or the snapshot, and every admin write,    */
/* is validated against these schemas.                                */
/* ------------------------------------------------------------------ */

export const PROJECT_CATEGORIES = [
  "AI Platform",
  "Agents",
  "Full-stack",
  "ML/CV",
  "Academic",
] as const;
export const projectCategorySchema = z.enum(PROJECT_CATEGORIES);
export type ProjectCategory = z.infer<typeof projectCategorySchema>;

export const PROJECT_STATUSES = ["shipped", "in-progress", "archived"] as const;
export const projectStatusSchema = z.enum(PROJECT_STATUSES);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const projectMetricSchema = z.object({
  label: z.string().min(1).max(80),
  value: z.string().min(1).max(40),
});
export type ProjectMetric = z.infer<typeof projectMetricSchema>;

const slugSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase letters, digits and hyphens only");

/** Full row as stored in Postgres. */
export const projectSchema = z.object({
  id: z.uuid(),
  slug: slugSchema,
  title: z.string().min(1).max(120),
  summary: z.string().min(1).max(200),
  body_md: z.string(),
  order: z.number().int(),
  status: projectStatusSchema,
  category: z.array(projectCategorySchema).min(1),
  tags: z.array(z.string().min(1).max(40)),
  featured: z.boolean(),
  published: z.boolean(),
  award: z.string().max(160).nullable(),
  role: z.string().max(160).nullable(),
  team_size: z.number().int().positive().max(50).nullable(),
  repo_url: z.url().nullable(),
  demo_url: z.url().nullable(),
  cover_path: z.string(),
  gallery_paths: z.array(z.string()),
  metrics: z.array(projectMetricSchema),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});
export type Project = z.infer<typeof projectSchema>;

/** What the admin editor submits (server fills id/timestamps). */
export const projectInputSchema = projectSchema
  .omit({ id: true, created_at: true, updated_at: true })
  .extend({ id: z.uuid().optional() });
export type ProjectInput = z.infer<typeof projectInputSchema>;

/** Snapshot file: content/snapshot/projects.json */
export const projectSnapshotSchema = z.object({
  generated_at: z.iso.datetime({ offset: true }),
  projects: z.array(projectSchema),
});
export type ProjectSnapshot = z.infer<typeof projectSnapshotSchema>;

/** GitHub stats pulled at build/revalidate time (optional per project). */
export const repoStatsSchema = z.object({
  stars: z.number().int().nonnegative(),
  language: z.string().nullable(),
  pushed_at: z.iso.datetime({ offset: true }).nullable(),
});
export type RepoStats = z.infer<typeof repoStatsSchema>;

/* ------------------------------------------------------------------ */
/* Contact form                                                        */
/* ------------------------------------------------------------------ */

export const contactInputSchema = z.object({
  name: z.string().trim().min(1, "Please add your name").max(100),
  email: z.email("Please enter a valid email").max(200),
  message: z.string().trim().min(10, "A little more detail, please").max(5000),
  /** Honeypot: real users never fill this. */
  company: z.string().max(0).optional().default(""),
});
export type ContactInput = z.infer<typeof contactInputSchema>;

export const contactMessageSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  message: z.string(),
  created_at: z.iso.datetime({ offset: true }),
});
export type ContactMessage = z.infer<typeof contactMessageSchema>;

/* ------------------------------------------------------------------ */
/* Typed content files (content/*.ts)                                  */
/* ------------------------------------------------------------------ */

export const linkSchema = z.object({
  label: z.string(),
  href: z.string(),
});

export const impactStatSchema = z.object({
  /** Numeric part that counts up, e.g. 45 */
  value: z.number(),
  /** Decimal places to show while counting */
  decimals: z.number().int().min(0).max(2).default(0),
  prefix: z.string().default(""),
  suffix: z.string().default(""),
  label: z.string(),
  /** Where the number comes from (role id), for traceability */
  source: z.string(),
});
export type ImpactStat = z.infer<typeof impactStatSchema>;

export const profileSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  headline: z.string(),
  valueStatement: z.string(),
  location: z.string(),
  email: z.email(),
  links: z.object({
    linkedin: z.url(),
    github: z.url(),
  }),
  resume: z.object({
    href: z.string(),
    label: z.string(),
  }),
  siteUrl: z.url(),
  impact: z.array(impactStatSchema),
});
export type Profile = z.infer<typeof profileSchema>;

export const roleHighlightSchema = z.object({
  metric: z.string(),
  text: z.string(),
});

export const roleSchema = z.object({
  id: z.string(),
  company: z.string(),
  location: z.string(),
  title: z.string(),
  start: z.string(),
  end: z.string(),
  summary: z.string(),
  highlights: z.array(roleHighlightSchema).min(3).max(4),
  tech: z.array(z.string()),
  details: z.array(z.string()),
});
export type Role = z.infer<typeof roleSchema>;

export const skillGroupSchema = z.object({
  id: z.string(),
  label: z.string(),
  skills: z.array(z.string()).min(1),
});
export type SkillGroup = z.infer<typeof skillGroupSchema>;

export const certificationSchema = z.object({
  name: z.string(),
  issuer: z.string(),
  status: z.enum(["earned", "in-progress"]),
});
export type Certification = z.infer<typeof certificationSchema>;

/** Background: no dates of any kind (privacy rule). */
export const educationSchema = z.object({
  id: z.string(),
  degree: z.string(),
  school: z.string(),
  detail: z.string().optional(),
  lines: z.array(
    z.object({
      text: z.string(),
      /** Optional link to an academic project page */
      projectSlug: z.string().optional(),
    }),
  ),
});
export type Education = z.infer<typeof educationSchema>;
