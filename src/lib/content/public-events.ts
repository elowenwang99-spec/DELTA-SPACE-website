import type { EventItem } from './schema';
const pending = /待确认|待补充|待定|待完善|待发布|待更新|暂无|TBD|示例|敬请期待/i;
export function publicEvents(rows: EventItem[]): EventItem[] {
  return rows
    .filter((e) => !e.isDemo && e.publicationStatus === 'published' && !pending.test(e.title))
    .map((e) => ({
      id: e.id,
      slotOnly: e.slotOnly,
      featured: !e.slotOnly && e.featured,
      articles: e.slotOnly ? undefined : e.articles,
      displayTitle: e.slotOnly ? undefined : e.displayTitle,
      partner: e.slotOnly ? undefined : e.partner,
      registration: e.slotOnly ? undefined : e.registration,
      title: e.slotOnly ? '场地已占用' : e.title,
      startAt: e.startAt,
      endAt: e.endAt,
      publicationStatus: e.publicationStatus,
      isDemo: false,
      status: e.status,
      location: 'DELTA SPACE 迭代空间',
      category: !e.slotOnly && e.category && !pending.test(e.category) ? e.category : undefined,
      summary: e.slotOnly || e.title === e.summary || pending.test(e.summary) ? '' : e.summary,
      deltaRole: e.slotOnly || pending.test(e.deltaRole) ? '' : e.deltaRole,
      photos: e.slotOnly ? [] : e.photos,
      poster: e.slotOnly ? undefined : e.poster,
      registerUrl: e.slotOnly ? null : e.registerUrl,
      recapUrl: e.slotOnly ? null : e.recapUrl,
    }));
}
