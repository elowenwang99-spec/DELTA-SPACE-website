import { createArc } from './arc-motion';

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
const blend = (a: number, b: number, t: number) => a + (b - a) * t;

// Δ and infinity share a single particle simulation. Morph progress comes directly
// from the page transition, so a return gesture retraces the same particle paths.
export function makeParticles(canvas: HTMLCanvasElement, reduced: MediaQueryList) {
  const sheet = canvas.parentElement!;
  const ctx = canvas.getContext('2d')!;
  let draw: ReturnType<typeof createArc> | undefined,
    loop = 0,
    start = 0,
    last = 0,
    active = false,
    mix = 0;
  let isMobile = false;
  let needsPaint = false;
  const warm = window.setTimeout(() => {
    draw ??= createArc(ctx);
  }, 600);
  function frame(now: number) {
    loop = 0;
    if (!active) return;
    // Animation is frame-driven during the morph; the static scene only needs
    // enough updates to keep its subtle shimmer moving.
    if (!reduced.matches && (mix === 0 || mix === 1) && now - last < 30) {
      loop = requestAnimationFrame(frame);
      return;
    }
    last = now;
    draw ??= createArc(ctx);
    const seconds = (now - start) / 840;
    const elapsed = seconds + Math.min(seconds, 1.38);
    const time = reduced.matches
      ? 17
      : 12.22 + elapsed + Math.max(0, 15.45 - 12.22 - elapsed) * clamp(mix * 5);
    if (isMobile) {
      ctx.resetTransform();
      ctx.clearRect(0, 0, 900, 560);
      const scale = blend(0.91, 0.98, mix);
      ctx.setTransform(scale, 0, 0, scale, 450 - blend(1090, 505, mix) * scale, 280 - 475 * scale);
    }
    draw(time, mix);
    if (!reduced.matches && (mix === 0 || mix === 1)) loop = requestAnimationFrame(frame);
  }
  function hide() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(loop);
    loop = 0;
    sheet.style.display = 'none';
  }
  function resize(slot: DOMRect | null) {
    isMobile = slot !== null;
    canvas.classList.toggle('is-compact', isMobile);
    const width = isMobile ? 900 : 1672;
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = isMobile ? 560 : 941;
    }
    canvas.style.width = slot ? slot.width + 'px' : '';
    canvas.style.height = slot ? slot.height + 'px' : '';
    // A phone's address bar can change the viewport repeatedly during a swipe.
    // Keep the particle clock running when this happens.
    needsPaint = true;
  }
  function show(q: number, offset: number) {
    const changed = q !== mix || !active || needsPaint;
    if (!active) {
      start = performance.now();
      last = 0;
      active = true;
      sheet.style.display = 'grid';
    }
    sheet.style.transform = 'translateY(' + offset + 'px)';
    if (changed) {
      mix = q;
      needsPaint = false;
      cancelAnimationFrame(loop);
      frame(performance.now());
    }
  }
  return {
    resize,
    hide,
    show,
    destroy() {
      hide();
      clearTimeout(warm);
    },
  };
}
