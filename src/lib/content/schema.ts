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

const guideEntry = z.object({
  ...common,
  views: z.array(z.enum(['series', 'themes', 'regular'])).min(1),
  name: text,
  choice: text.optional(),
  focus: text,
  question: text,
  description: text,
  cover: z.union([asset, z.string().regex(/^\/studio\/(?:[A-Z]+\.webp|ip-[a-z]+\.png|guide\/(?:drive|ip-[a-z]+)\.webp)$/)]),
  artwork: z
    .string()
    .regex(/^\/studio\/(?:guide\/(ip|regular)-[a-z]+\.webp|(ip|regular)-[a-z]+\.png)$/)
    .optional(),
  category: text.optional(),
  eventIds: z.array(id).default([]),
  reading: z.object({ eventId: id, title: text }).optional(),
});
export type GuideEntry = z.infer<typeof guideEntry>;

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
  slotOnly: z.boolean().optional(),
  featured: z.boolean().optional(),
  articles: z.array(webUrl).optional(),
  photos: z.array(asset).default([]),
  poster: asset.optional(),
  liveUrl: webUrl.optional(),
  registration: z.enum(['invite', 'article', 'external', 'notice']).optional(),
  deadline: z.iso.datetime({ offset: true }).optional(),
  ...common,
  title: text,
  status: z.enum(['upcoming', 'past', 'cancelled', 'paused']),
  // A historical ticket sometimes provides only a date. Never invent an hour.
  startAt: z.union([z.iso.datetime({ offset: true }), z.iso.date()]),
  additionalDates: z.array(z.iso.date()).optional(),
  displayTitle: text.optional(),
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
  logo: asset,
  track: text,
  profile: z
    .object({
      school: text,
      work: text,
      question: text,
      portrait: asset,
      caption: text,
      credit: text,
      workspace: asset,
      annotation: text,
      article: webUrl,
      team: webUrl,
      more: webUrl,
      demo: webUrl,
      source: webUrl,
      story: z.array(z.object({ title: text, text })).min(1),
      eventId: id,
      eventLine: text,
      example: z.array(text).length(3),
    })
    .optional(),
  examples: z
    .array(z.object({ topic: text, quote: text, question: text }))
    .min(1)
    .max(4)
    .optional(),
});
export const bundleSchema = z
  .object({
    explore: exploreSchema.prefault({}),
    eventGuide: unique(guideEntry),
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
