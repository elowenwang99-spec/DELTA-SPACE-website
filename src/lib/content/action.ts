import type { EventItem } from './schema';
export function action(e: EventItem, now = Date.now()): { text: string; url?: string } {
  if (e.status === 'cancelled') return { text: '活动已取消' };
  if (e.status === 'paused') return { text: '暂不推进' };
  if (e.status === 'past' || (e.endAt && Date.parse(e.endAt) <= now)) return { text: '活动已结束' };
  if (e.registration === 'invite') return { text: '定向邀请' };
  if (e.deadline && Date.parse(e.deadline) <= now) return { text: '报名已截止' };
  if (!e.registerUrl || e.registration === 'notice') return { text: '报名信息待公布' };
  return { url: e.registerUrl, text: e.registration === 'article' ? '查看推文并报名' : '前往报名' };
}
