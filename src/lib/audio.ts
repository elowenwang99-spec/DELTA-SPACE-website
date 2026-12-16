import { read } from './storage';
let audio: AudioContext | undefined;
function note(hz: number, length: number) {
  if (document.hidden) return;
  try {
    const c = (audio ??= new AudioContext());
    if (c.state === 'suspended') void c.resume().catch(() => {});
    const osc = c.createOscillator(),
      gain = c.createGain();
    osc.frequency.value = hz;
    osc.type = 'triangle';
    gain.gain.value = 0.06;
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + length);
    osc.connect(gain).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + length);
  } catch {}
}
export function playCue(name: 'drop' | 'camera' | 'tap') {
  if (read('音效') === '1')
    note({ drop: 880, camera: 175, tap: 523 }[name], name === 'camera' ? 0.09 : 0.26);
}
export function loop() {
  let n = 0;
  const timer = setInterval(() => {
    if (read('音乐') === '1' && !document.hidden)
      note(
        [262, 392, 494, 587, 330, 440, 523, 392, 220, 330, 440, 523, 196, 294, 392, 494][n++ % 16],
        0.67,
      );
  }, 440);
  return () => clearInterval(timer);
}
