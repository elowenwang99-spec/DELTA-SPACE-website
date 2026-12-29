// Optical profile only. No page, text or logo is baked into this texture.
// Run with node scripts/bake-liquid.mjs when changing the shape of the refraction.
import sharp from 'sharp';
import fs from 'node:fs';
const out = 'public/studio/flow/';
fs.mkdirSync(out, { recursive: true });
const { sin, cos, exp, sqrt, round } = Math;
const bell = (x) => exp(-x * x),
  clamp = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
function profile(s) {
  return (
    -0.107 * (s - 0.5) +
    0.062 * sin(6.55 * s + 0.86) +
    0.024 * sin(12.2 * s - 0.9) +
    0.012 * sin(17.1 * s + 2.1)
  );
}
const width = 1080,
  height = 1660,
  across = 0.78,
  along = 1.76;
const shine = Buffer.alloc(width * height * 4),
  vector = Buffer.alloc(width * height * 3);
const curve = Array.from(
  { length: 1025 },
  (_, i) => +profile((i / 1024) * along - (along - 1) / 2).toFixed(6),
);
fs.writeFileSync('src/app/lens-profile.json', JSON.stringify({ across, along, curve }));
const hueA = [0.1, 0.4, 1],
  hueB = [1, 0.347, 0.087];
for (let j = 0; j < height; j++) {
  const s = ((j + 0.5) / height) * along - (along - 1) / 2;
  const b = profile(s),
    der = (profile(s + 0.0005) - profile(s - 0.0005)) * 1000;
  const nx = 1 / sqrt(1 + der * der),
    ny = -der * nx;
  const w = 0.096 + 0.028 * cos(s * 7.9 - 0.7) + 0.011 * sin(s * 11);
  const color = clamp(0.5 + 0.87 * sin((s - 0.47) * 5.14) + 0.12 * cos(12 * s));
  const luminance = 0.33 + 0.65 * (0.5 + 0.5 * cos(s * 10.98 + 1.85));
  const ridge = 0.35 + 0.66 * lum(s);
  function lum(q) {
    return Math.pow(0.5 + 0.5 * cos(9.6 * q + 0.3), 2);
  }
  for (let i = 0; i < width; i++) {
    const x = ((i + 0.5) / width) * across - across * 0.5;
    const f = ((x - b) * nx) / w,
      t = j * width + i,
      a = t * 4;
    const fade = clamp((0.38 - Math.abs(x)) / 0.07);
    const field = bell(f * 0.89) * fade;
    const shift = field * (0.62 * sin(f * 2.48) + 0.21 * sin(s * 8.6 + 1.2) * sin(2.2 * f));
    const skew = field * 0.16 * sin(f * 1.8) * cos(s * 15);
    vector[t * 3] = round(128 + 125 * (nx * shift - ny * skew));
    vector[t * 3 + 1] = round(128 + 125 * (ny * shift + nx * skew));
    vector[t * 3 + 2] = 128;
    const foil = 0.37 + 0.13 * sin(7 * s + 1.6);
    const echo = -0.67 + 0.21 * cos(5 * s - 0.1);
    const lit = lum(s + f * 0.098);
    const glass = field * (0.23 + 0.45 * lit);
    const rim =
      bell((f - foil) * 4.3) * (0.22 + 0.56 * lit) +
      bell((f - echo) * 5.1) * (0.06 + 0.15 * (1 - lit));
    const highlight =
      (0.1 + 0.88 * lit) * bell((f - foil) * 24) + 0.2 * (1 - lit) * bell((f - echo) * 29);
    const seam = bell(f * 4.8) * (0.11 + 0.24 * luminance) + bell(f * 44) * 0.15 * ridge;
    const crest = fade * (highlight + seam);
    const alpha = clamp(glass * 0.64 + field * 0.22 + rim * 0.82 * fade + crest);
    for (let k = 0; k < 3; k++) {
      const m = mix(hueA[k], hueB[k], clamp(color + 0.13 * f));
      const value = m * (glass + rim * fade + crest * 0.36) + crest * 0.9 + rim * fade * 0.085;
      shine[a + k] = round(255 * clamp(value / (alpha + 0.0001)));
    }
    shine[a + 3] = round(255 * alpha);
  }
}
await sharp(shine, { raw: { width, height, channels: 4 } })
  .webp({ quality: 94, alphaQuality: 100 })
  .toFile(out + 'current.webp');
const normal = () => sharp(vector, { raw: { width, height, channels: 3 } }).resize(360, 552);
await normal()
  .png({ compressionLevel: 9 })
  .toFile(out + 'lens.png');
// For a bottom-to-top sweep, (x,y) -> (y,1-x), vectors -> (dy,-dx).
const rotated = Buffer.alloc(vector.length);
for (let j = 0; j < height; j++)
  for (let i = 0; i < width; i++) {
    const a = (j * width + i) * 3,
      b = ((width - 1 - i) * height + j) * 3;
    rotated[b] = vector[a + 1];
    rotated[b + 1] = 256 - vector[a];
    rotated[b + 2] = 128;
  }
await sharp(rotated, { raw: { width: height, height: width, channels: 3 } })
  .resize(552, 360)
  .png({ compressionLevel: 9 })
  .toFile(out + 'rise.png');
