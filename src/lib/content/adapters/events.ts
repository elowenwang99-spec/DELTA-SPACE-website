import { z } from 'zod';
import { eventSchema } from '../schema';
const base = z.object({
  id: z.string(),
  masterId: z.string().optional(),
  title: z.string(),
  startAt: z.string(),
  endAt: z.string(),
  category: z.string().optional(),
  location: z.string().default('地点待确认'),
  deltaRole: z.string().default('参与'),
  summary: z.string().optional(),
  cancelled: z.boolean().default(false),
});
const extra = eventSchema
  .pick({
    photos: true,
    poster: true,
    liveUrl: true,
    registration: true,
    deadline: true,
    recapUrl: true,
    registerUrl: true,
  })
  .partial()
  .extend({ id: z.string(), calendarId: z.string().optional(), internal: z.boolean().optional() });
export function mapEvents(calendar: unknown[], master: unknown[], hide = false) {
  const rows = master.map((x) => extra.parse(x));
  return calendar.flatMap((raw) => {
    const e = base.parse(raw);
    if (!(Date.parse(e.endAt) > Date.parse(e.startAt))) throw Error('无效活动时段');
    const hits = rows.filter((m) => m.id === e.masterId);
    const m = hits.length === 1 && hits[0].calendarId === e.id ? hits[0] : null;
    if (hide && (!m || m.internal === true)) return [];
    return [
      eventSchema.parse({
        ...m,
        ...e,
        summary: e.summary || e.title,
        publicationStatus: 'published',
        isDemo: false,
        status: e.cancelled ? 'cancelled' : 'upcoming',
      }),
    ];
  });
}
