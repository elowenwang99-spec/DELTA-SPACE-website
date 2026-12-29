import profile from './lens-profile.json';

const { across, along } = profile;

export function LiquidIntro() {
  return (
    <div className="liquid-intro" aria-hidden="true">
      <div className="liquid-front" />
      <div className="liquid-front liquid-reflection" />
    </div>
  );
}

// A translucent glint in the shared light. It never clips or distorts a page.
export function makeLens(root: HTMLElement) {
  const lens = root.querySelector<HTMLElement>('.liquid-intro')!;
  const [light, reflection] = lens.querySelectorAll<HTMLElement>('.liquid-front');
  let active = '';
  function clear() {
    if (!active) return;
    active = '';
    lens.style.display = 'none';
  }
  function paint(kind: 'drift' | 'door' | 'rise', p: number, w: number, h: number) {
    const door = kind === 'door';
    const rise = kind === 'rise';
    const length = rise ? w : h;
    const distance = rise ? h : w;
    const travel = door ? -0.2 + 0.7 * p : -0.205 + 1.41 * p;
    const scale = (door ? Math.pow(1 - p, 0.78) : 1) * (distance < length ? 0.86 : 1);
    const width = across * distance * scale;
    const left = travel * distance - width / 2;
    const top = (-(along - 1) / 2 + 0.57 * (p - 0.5)) * length;
    const sx = width / 1080;
    const sy = (along * length) / 1660;
    if (active !== kind) {
      active = kind;
      lens.style.display = 'block';
      reflection.style.display = door ? 'block' : 'none';
    }
    const fade = Math.min(1, p * 6, (1 - p) * (door ? 14 : 6));
    lens.style.opacity = String(fade * (rise ? 0.29 : door ? 0.57 : 0.58));
    light.style.transform = rise
      ? `matrix(0,${-sx},${sy},0,${top},${h - left})`
      : `matrix(${sx},0,0,${sy},${left},${top})`;
    if (door) reflection.style.transform = `matrix(${-sx},0,0,${sy},${w - left},${top})`;
  }
  return { paint, clear };
}
