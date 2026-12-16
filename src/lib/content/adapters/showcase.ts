import { projectSchema } from '../schema';
export function showcase(rows: Record<string, unknown>[]) {
  return rows.flatMap((r) => {
    if (r.approved !== true || !['入驻', '长期合作', '孵化支持'].includes(String(r.relation)))
      return [];
    const item = projectSchema.safeParse({ ...r, isDemo: false, publicationStatus: 'published' });
    return item.success ? [item.data] : [];
  });
}
