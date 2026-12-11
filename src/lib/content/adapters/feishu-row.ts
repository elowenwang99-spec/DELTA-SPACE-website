interface Column {
  key: string;
  label: string;
  type: string;
}
export function decodeRow(
  fields: string[],
  row: unknown[],
  columns: readonly Column[],
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const column of columns) {
    const index = fields.indexOf(column.label);
    if (index < 0) throw new Error(`Missing mapped field: ${column.label}`);
    let value = row[index] ?? null;
    if (column.type === 'select' && Array.isArray(value)) {
      if (value.length !== 1) throw new Error(`Expected single selection: ${column.label}`);
      value = value[0];
    }
    if (
      ['registerUrl', 'recapUrl', 'websiteUrl', 'contactUrl'].includes(column.key) &&
      value === ''
    )
      value = null;
    result[column.key] = value;
  }
  return result;
}
