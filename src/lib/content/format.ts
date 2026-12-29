export function formatEventTime(iso: string) {
  if (iso.length === 10) return iso;
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}
export const eventStatusLabels = {
  upcoming: '即将举行',
  past: '往期活动',
  cancelled: '已取消',
  paused: '暂不推进',
} as const;
