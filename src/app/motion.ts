import { makeLens } from './liquid-intro';
import { makeParticles, clamp } from './particles';

function smooth(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

function opacity(node: HTMLElement | SVGElement, value: number) {
  const next = value.toFixed(3);
  if (node.style.opacity !== next) node.style.opacity = next;
}

// Native scrolling owns the document. Only light and illustration layers are fixed.
// Measure section centres after layout changes, never move the reader to a stop.
export function startFilm(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  onChapter: (chapter: string) => void,
) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width:821px) and (min-aspect-ratio:6/5) and (min-height:600px)');
  const light = root.querySelector<HTMLElement>('.sky-light')!;
  const shimmer = root.querySelector<SVGElement>('.ds-backdrop > .sky-shimmer')!;
  const glass = makeLens(root);
  const particles = makeParticles(canvas, reduced);
  const sections = Array.from(root.querySelectorAll<HTMLElement>('.ds-screen'));
  const stops = sections.map((el) => ({
    el,
    sky: root.querySelector<HTMLElement>('[data-sky="' + el.id + '"]'),
    top: 0,
    bottom: 0,
    center: 0,
    weight: 0,
  }));
  const byId = Object.fromEntries(stops.map((s) => [s.el.id, s]));
  const { home, space, gate, delta, potential, unfinished } = byId;
  const anchors = [delta, potential].map((s) => s.el.querySelector<HTMLElement>('.mobile-art')!);
  let current: HTMLElement | undefined;
  let frame = 0;
  let dirty = true;
  let width = 0;
  let height = 0;

  function measure() {
    dirty = false;
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    stops.forEach((stop) => {
      const rect = stop.el.getBoundingClientRect();
      stop.top = rect.top + scrollY;
      stop.bottom = rect.bottom + scrollY;
      stop.center = (stop.top + stop.bottom) / 2;
    });
    for (const [i, stop] of [delta, potential].entries()) {
      const rect = anchors[i].getBoundingClientRect();
      stop.center = wide.matches
        ? (stop.top + stop.bottom) / 2
        : rect.top + scrollY + rect.height / 2;
      if (i === 0) particles.resize(wide.matches ? null : rect);
    }
  }

  function render() {
    frame = 0;
    if (dirty) measure();
    const y = scrollY;
    const mid = y + height / 2;
    const page = sections.find((el) => el.matches('[data-page]:target'));
    const active =
      stops.find((s) => s.top < s.bottom && mid < s.bottom)?.el ?? page ?? byId.unfinished.el;
    if (current !== active) {
      current?.classList.remove('in-view');
      active.classList.add('in-view');
      current = active;
      onChapter(active.dataset.chapter || 'home');
    }

    // These textures share one viewport. A section only changes its contribution
    // to the light, never the position or the size of the background.
    for (const s of stops) {
      const overlap = Math.min(y + height, s.bottom) - Math.max(y, s.top);
      s.weight = smooth(overlap / height);
      if (s.sky) opacity(s.sky, s.weight);
    }
    const intro = page ? 0 : smooth((unfinished.bottom - y) / height);
    opacity(light, 0.48 - (wide.matches ? 0.16 : 0) * intro);
    opacity(shimmer, 0.46 + 0.54 * home.weight);
    gate.sky!.classList.toggle('gate-run', gate.weight > 0.08);

    const between = (a: number, b: number) => clamp((mid - a) / (b - a));
    if (page) {
      glass.clear();
      particles.hide();
      return;
    }
    if (reduced.matches) glass.clear();
    else if (mid > home.center && mid < space.center)
      glass.paint('drift', between(home.center, space.center), width, height);
    else if (mid >= space.center && mid < gate.center)
      glass.paint('door', between(space.center, gate.center), width, height);
    else glass.clear();

    // Keep one illustration between its two text blocks, including when the
    // phone layout places the two illustration slots closer together.
    if (potential.bottom <= y || delta.center >= y + height * 0.72) {
      particles.hide();
    } else {
      const t = between(delta.center, potential.center);
      const mix = reduced.matches ? Number(t >= 0.5) : smooth((t - 0.14) / 0.72);
      const center = Math.max(delta.center, Math.min(mid, potential.center));
      particles.show(mix, center - mid);
    }
  }

  function scroll() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function refresh() {
    dirty = true;
    scroll();
  }

  // Animate a deliberate short link only. Longer links use the browser's
  // normal anchor jump so they don't race through the whole site.
  function nav(e: MouseEvent) {
    if (
      reduced.matches ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      e.ctrlKey ||
      !(e.target instanceof Element)
    )
      return;
    const link = e.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.hash.slice(1));
    if (
      !target?.matches('.ds-screen') ||
      target.hasAttribute('data-page') ||
      root.querySelector('[data-page]:target') ||
      Math.abs(target.getBoundingClientRect().top) > height * 1.5
    )
      return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const observer = new ResizeObserver(refresh);
  for (const el of [...sections, ...anchors]) observer.observe(el);
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  root.addEventListener('click', nav, opts);
  window.addEventListener('resize', refresh, opts);
  window.addEventListener('hashchange', refresh, opts);
  window.addEventListener('scroll', scroll, { ...opts, passive: true });
  reduced.addEventListener('change', refresh, opts);
  render();
  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    glass.clear();
    particles.destroy();
  };
}
