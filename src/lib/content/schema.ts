import { z } from 'zod';
const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const webUrl = z
  .url()
  .refine(
    (s) => ['https:', 'http:'].includes(new URL(s).protocol),
    'Only HTTP(S) URLs are allowed',
  );
const contactUrl = z
  .url()
  .refine(
    (s) => ['https:', 'http:', 'mailto:'].includes(new URL(s).protocol),
    'Unsafe contact URL',
  );
const common = { id, publicationStatus: z.enum(['draft', 'published']), isDemo: z.boolean() };
export const asset = z
  .string()
  .regex(/^\/(?:media|world)\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(?:png|webp|jpg|jpeg)$/);
const member = z.object({
  ...common,
  nickname: text.optional(),
  portrait: asset,
  role: text.optional(),
  interests: text.optional(),
  quote: text.optional(),
  active: z.boolean().default(false),
});
const idea = z.object({ ...common, title: text, summary: text, eventId: id.optional() });
const letter = z.object({
  ...common,
  title: text,
  body: text,
  signature: text,
  limited: z.boolean().default(false),
});
const partner = z.object({ ...common, name: text, group: text, logo: asset });
const unique = <T extends z.ZodType<{ id: string }>>(schema: T) =>
  z
    .array(schema)
    .refine((items) => new Set(items.map((x) => x.id)).size === items.length, 'duplicate ID')
    .default([]);
export const exploreSchema = z.object({
  members: unique(member),
  ideas: unique(idea),
  letters: unique(letter),
  partners: unique(partner),
});
export type Explore = z.infer<typeof exploreSchema>;

export const siteSchema = z.object({
  ...common,
  brandName: text,
  oneLiner: text,
  mission: text,
  about: text,
  address: text,
  contactText: text,
  contactUrl: contactUrl.nullable().default(null),
});
export const eventSchema = z.object({
  photos: z.array(asset).default([]),
  poster: asset.optional(),
  liveUrl: webUrl.optional(),
  registration: z.enum(['invite', 'article', 'external', 'notice']).optional(),
  deadline: z.iso.datetime({ offset: true }).optional(),
  ...common,
  title: text,
  status: z.enum(['upcoming', 'past', 'cancelled']),
  startAt: z.iso.datetime({ offset: true }),
  endAt: z.iso.datetime({ offset: true }).optional(),
  category: text.optional(),
  partner: text.optional(),
  guest: text.optional(),
  agenda: text.optional(),
  scale: text.optional(),
  location: text,
  deltaRole: text,
  summary: text,
  recapUrl: webUrl.nullable().default(null),
  registerUrl: webUrl.nullable().default(null),
});
export const projectSchema = z.object({
  ...common,
  name: text,
  tagline: text,
  team: text,
  stage: text,
  needs: text,
  contactText: text,
  websiteUrl: webUrl.nullable().default(null),
});
export const bundleSchema = z
  .object({
    explore: exploreSchema.prefault({}),
    site: siteSchema,
    events: z.array(eventSchema),
    projects: z.array(projectSchema),
  })
  .superRefine((bundle, ctx) => {
    for (const key of ['events', 'projects'] as const) {
      const seen = new Set<string>();
      bundle[key].forEach((r, index) => {
        if (seen.has(r.id))
          ctx.addIssue({
            code: 'custom',
            path: [key, index, 'id'],
            message: `duplicate ${key} ID: ${r.id}`,
          });
        seen.add(r.id);
      });
    }
    if (bundle.site.publicationStatus !== 'published')
      ctx.addIssue({
        code: 'custom',
        path: ['site', 'publicationStatus'],
        message: 'Site configuration must be published',
      });
  });
export type SiteConfig = z.infer<typeof siteSchema>;
export type EventItem = z.infer<typeof eventSchema>;
export type ProjectItem = z.infer<typeof projectSchema>;
export type ContentBundle = z.infer<typeof bundleSchema>;
