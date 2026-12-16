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
