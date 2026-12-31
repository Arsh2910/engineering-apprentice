export function listPage(reports, limit, cursor = null) {
  if (!Number.isInteger(limit) || limit < 1) throw new Error('Positive limit required');
  const ordered = [...reports].sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
  const remaining = cursor ? ordered.filter(r => r.createdAt < cursor.createdAt || (r.createdAt === cursor.createdAt && r.id.localeCompare(cursor.id) > 0)) : ordered;
  const items = remaining.slice(0, limit);
  const last = items.at(-1);
  return { items, next: remaining.length > limit ? { createdAt: last.createdAt, id: last.id } : null };
}
