const memory = new Map<string, string>();
export function read(k: string) {
  try {
    return memory.get(k) ?? localStorage.getItem('ds:' + k);
  } catch {
    return memory.get(k);
  }
}
export function save(k: string, v: string) {
  memory.set(k, v);
  try {
    localStorage.setItem('ds:' + k, v);
  } catch {}
}
export function bag(): string[] {
  try {
    const b = JSON.parse(read('bag') || '[]');
    return Array.isArray(b) ? b.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
export function collect(key: string) {
  save('bag', JSON.stringify([...new Set([...bag(), key])]));
}
export function claims(): Record<string, string> {
  try {
    return JSON.parse(read('claims') || '{}') || {};
  } catch {
    return {};
  }
}
