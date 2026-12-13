import React, { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;
  uniform vec2 u_res;
  uniform float u_time;
  uniform sampler2D u_sim;   // r,g = wave slope, b = wave height (interactive water sim)
  uniform vec2 u_simScale;
  uniform float u_depth;     // 0.0 (surface) -> 1.0 (deep ocean as user scrolls)
  uniform vec3 u_colMist;
  uniform vec3 u_colMid;
  uniform vec3 u_colDeep;
  uniform vec3 u_colAbyss;

  // Hash & smooth value noise
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // Directional wind-wave height field (fast 3-octave)
  float waveHeight(vec2 p, float t) {
    float h = 0.0;
    vec2 wind1 = vec2(0.85, 0.45);
    vec2 wind2 = vec2(0.42, -0.78);
    h += sin(dot(p, wind1) * 3.1 - t * 1.45 + noise(p * 1.2 + t * 0.15) * 1.5) * 0.38;
    h += sin(dot(p, wind2) * 4.4 - t * 1.85) * 0.24;

    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    vec2 q = rot * p;
    h += (noise(q * 3.8 + vec2(t * 0.55, t * 0.28)) - 0.5) * 0.36;
    h += (noise(p * 8.2 + vec2(-t * 0.72, t * 0.44)) - 0.5) * 0.18;
    return h;
  }

  // Organic underwater caustic web
  float caustic(vec2 uv, float t) {
    vec2 p = uv * 5.5;
    float c1 = abs(sin(p.x + sin(p.y * 1.3 + t * 0.8) * 1.2 + t * 0.55));
    float c2 = abs(sin(p.y * 1.15 + cos(p.x * 1.25 - t * 0.7) * 1.2 - t * 0.48));
    float web = 1.0 - smoothstep(0.0, 0.34, min(c1, c2));

    vec2 p2 = uv * 8.2 + vec2(2.3, -1.7);
    float c3 = abs(sin(p2.x * 0.9 + cos(p2.y * 1.2 - t * 0.9) * 1.1 - t * 0.6));
    float c4 = abs(sin(p2.y * 1.1 + sin(p2.x * 1.1 + t * 0.75) * 1.1 + t * 0.5));
    float web2 = 1.0 - smoothstep(0.0, 0.30, min(c3, c4));

    return clamp(web * 0.65 + web2 * 0.5, 0.0, 1.0);
  }

  void main() {
    vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
    // Perspective tilt subtly toward horizon at top like ocean photo
    float persp = mix(1.55, 0.85, v_uv.y);
    vec2 p = (v_uv - 0.5) * aspect * 3.2 * persp;

    // Sample wave height & compute surface normal via finite differences
    float e = 0.018;
    float h0 = waveHeight(p, u_time);
    float hx = waveHeight(p + vec2(e, 0.0), u_time);
    float hy = waveHeight(p + vec2(0.0, e), u_time);

    // Interactive water simulation (smoothly interpolated by the GPU)
    vec3 sim = texture2D(u_sim, vec2(v_uv.x, 1.0 - v_uv.y) * u_simScale).rgb;
    vec2 simGrad = (sim.rg - 0.5) * 2.0;
    float simH = (sim.b - 0.5) * 2.0;

    vec3 normal = normalize(vec3(
      (h0 - hx) / e - simGrad.x * 5.2,
      (h0 - hy) / e + simGrad.y * 5.2,
      1.05
    ));

    // Refracted seabed UV
    vec2 refractedUv = v_uv * aspect + normal.xy * 0.06;
    float caust = caustic(refractedUv, u_time);

    // Smoothly interpolated ocean palette (Day / Sunset / Moonlight) + scroll depth
    float lrMix = smoothstep(0.05, 0.92, v_uv.x);
    vec3 waterCol = mix(u_colMist, u_colMid, lrMix * 0.72 + (1.0 - v_uv.y) * 0.14);
    waterCol = mix(waterCol, u_colDeep, smoothstep(0.35, 1.0, v_uv.x) * 0.62);
    // Gently deepen the ocean color as the user scrolls down the page
    waterCol = mix(waterCol, u_colAbyss, u_depth * (0.28 + lrMix * 0.24));

    // Delicate underwater caustics (soften slightly in deeper water)
    waterCol += mix(u_colMid, vec3(1.0), 0.35) * caust * mix(0.06, 0.18, lrMix) * (1.0 - u_depth * 0.3);

    // Soft silky wave sheen & crisp glints on ripple crests
    vec3 sunDir = normalize(vec3(0.35, -0.45, 0.82));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 32.0);
    float broadSheen = pow(max(dot(normal, halfVec), 0.0), 6.0);
    float simEnergy = clamp(length(simGrad) * 1.4, 0.0, 1.0);

    waterCol += vec3(0.75, 0.95, 0.98) * broadSheen * 0.07;
    waterCol += vec3(1.0, 1.0, 1.0) * spec * (0.28 + simEnergy * 0.55);

    // Clear 3D crest highlight & soft teal trough shadow for interactive drag ripples
    waterCol += vec3(0.92, 0.99, 1.0) * clamp(simH, 0.0, 1.0) * 0.30;
    waterCol -= vec3(0.14, 0.22, 0.24) * clamp(-simH, 0.0, 1.0) * 0.52;

    gl_FragColor = vec4(clamp(waterCol, 0.0, 1.0), 1.0);
  }
`;

const REEF_FISH_VARIETIES = [
  // 1. Clown anemonefish (soft pastel coral + creamy white saddles)
  {
    body: '#f4845f',
    bodyEdge: '#d96b48',
    dorsal: '#f79d7e',
    fin: 'rgba(247, 157, 126, 0.84)',
    finRay: 'rgba(186, 88, 56, 0.32)',
    finEdge: 'rgba(71, 85, 105, 0.48)',
    tailType: 'round',
    bands: [
      { t: 0.24, w: 0.085, color: '#fffbf7', border: 'rgba(71, 85, 105, 0.45)' },
      { t: 0.54, w: 0.11, color: '#fffbf7', border: 'rgba(71, 85, 105, 0.45)' },
      { t: 0.84, w: 0.065, color: '#fffbf7', border: 'rgba(71, 85, 105, 0.45)' },
    ],
  },
  // 2. Orange clownfish (warm honey-apricot + creamy white bands)
  {
    body: '#f6b25e',
    bodyEdge: '#d9913b',
    dorsal: '#fbc780',
    fin: 'rgba(251, 199, 128, 0.84)',
    finRay: 'rgba(180, 118, 42, 0.3)',
    finEdge: 'rgba(71, 85, 105, 0.42)',
    tailType: 'round',
    bands: [
      { t: 0.23, w: 0.08, color: '#fffcf7', border: 'rgba(71, 85, 105, 0.42)' },
      { t: 0.55, w: 0.1, color: '#fffcf7', border: 'rgba(71, 85, 105, 0.42)' },
    ],
  },
  // 3. Saddleback anemonefish (soft cocoa-taupe + warm amber snout + cream saddle)
  {
    body: '#5c4d46',
    bodyEdge: '#413530',
    dorsal: '#75635a',
    fin: 'rgba(92, 77, 70, 0.82)',
    finRay: 'rgba(255, 250, 240, 0.22)',
    tailType: 'round',
    bands: [
      { t: 0.08, w: 0.08, color: '#e6a85c' },
      { t: 0.28, w: 0.09, color: '#fef7e6' },
      { t: 0.62, w: 0.13, color: '#fef7e6' },
    ],
  },
  // 4. Tomato clownfish (soft rose-terracotta + pearl white collar)
  {
    body: '#ea7163',
    bodyEdge: '#c85346',
    dorsal: '#f29085',
    fin: 'rgba(242, 144, 133, 0.84)',
    finRay: 'rgba(176, 72, 60, 0.3)',
    tailType: 'round',
    bands: [{ t: 0.24, w: 0.075, color: '#fffafa', border: 'rgba(160, 70, 60, 0.35)' }],
  },
  // 5. Pink anemonefish (dreamy blush-peach + soft cream collar)
  {
    body: '#f6aa99',
    bodyEdge: '#da8674',
    dorsal: '#fde2d8',
    fin: 'rgba(253, 212, 198, 0.84)',
    finRay: 'rgba(196, 118, 102, 0.26)',
    tailType: 'round',
    bands: [{ t: 0.25, w: 0.06, color: '#fff9f6' }],
  },
  // 6. Blue green damselfish (pastel sky-aqua)
  {
    body: '#7dd3fc',
    bodyEdge: '#38bdf8',
    dorsal: '#bae6fd',
    fin: 'rgba(186, 230, 253, 0.8)',
    finRay: 'rgba(56, 189, 248, 0.35)',
    scales: 'rgba(240, 249, 255, 0.42)',
    tailType: 'fork',
    bands: [{ t: 0.45, w: 0.28, color: 'rgba(224, 247, 254, 0.42)' }],
  },
  // 7. Goldtail demoiselle (soft cornflower blue + pastel butter-gold tail)
  {
    body: '#60a5fa',
    bodyEdge: '#3b82f6',
    dorsal: '#93c5fd',
    fin: 'rgba(147, 197, 253, 0.8)',
    finRay: 'rgba(59, 130, 246, 0.32)',
    tailColor: '#fde073',
    scales: 'rgba(219, 234, 254, 0.35)',
    tailType: 'fork',
    bands: [{ t: 0.85, w: 0.14, color: '#fde073' }],
  },
  // 8. Bluestreak damselfish (soft twilight-indigo + pastel baby-blue streaks)
  {
    body: '#475585',
    bodyEdge: '#334168',
    dorsal: '#7dd3fc',
    fin: 'rgba(100, 116, 172, 0.8)',
    finRay: 'rgba(186, 230, 253, 0.4)',
    tailType: 'fork',
    bands: [
      { t: 0.36, w: 0.07, color: '#f0f9ff' },
      { t: 0.62, w: 0.09, color: '#7dd3fc' },
    ],
  },
  // 9. Goldbelly damsel (soft periwinkle blue + pastel lemon-gold tail)
  {
    body: '#6889e8',
    bodyEdge: '#4b69c6',
    dorsal: '#9bb4f5',
    fin: 'rgba(250, 224, 120, 0.85)',
    finRay: 'rgba(180, 145, 50, 0.3)',
    tailColor: '#fae078',
    scales: 'rgba(224, 231, 255, 0.32)',
    tailType: 'fork',
    bands: [{ t: 0.82, w: 0.16, color: '#fae078' }],
  },
  // 10. Talbot's demoiselle (soft lavender-pearl + pastel butter head + soft coral dorsal)
  {
    body: '#e2e8f0',
    bodyEdge: '#cbd5e1',
    dorsal: '#fb9c6c',
    fin: 'rgba(241, 245, 249, 0.85)',
    finRay: 'rgba(148, 163, 184, 0.3)',
    tailType: 'fork',
    bands: [
      { t: 0.14, w: 0.16, color: '#fef08a' },
      { t: 0.48, w: 0.09, color: '#475569' },
    ],
  },
  // 11. Threespot angelfish (soft pastel butter-lemon + periwinkle snout)
  {
    body: '#fde68a',
    bodyEdge: '#f5cb5c',
    dorsal: '#fef3c7',
    fin: 'rgba(253, 230, 138, 0.86)',
    finRay: 'rgba(202, 138, 4, 0.28)',
    scales: 'rgba(255, 251, 235, 0.45)',
    tailType: 'round',
    bands: [
      { t: 0.05, w: 0.04, color: '#60a5fa' },
      { t: 0.22, w: 0.045, color: '#475569' },
    ],
  },
];

function lerpAngle(current, target, factor) {
  let diff = target - current;
  while (diff < -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  return current + diff * factor;
}

function compileShader(gl, type, src) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function drawTopDownReefFish(ctx, fish, time) {
  const { x, y, angle, length, swimPhase, speed, variety } = fish;
  const waveAmp = 0.075 + Math.min(speed * 0.025, 0.095);
  const segs = 16;

  // Traveling S-curve along the spine (head steady, tail whips smoothly)
  const spineY = (t) => Math.sin(swimPhase - t * 4.2) * length * waveAmp * (t * t * 0.85 + t * 0.15);

  // Top-down tropical reef fish profile (plump rounded head & shoulders, sleek tail)
  const halfWidth = (t) => {
    const profile = Math.sin(Math.pow(t, 0.52) * Math.PI);
    return profile * (length * 0.195) + (1 - t) * 1.2;
  };

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 1. Soft underwater shadow on the sunlit ocean floor
  ctx.save();
  ctx.translate(length * 0.09, length * 0.15);
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const px = -t * length;
    const py = spineY(t);
    const w = halfWidth(t);
    if (i === 0) ctx.moveTo(px + 2, py);
    else ctx.lineTo(px, py - w);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const px = -t * length;
    const py = spineY(t);
    const w = halfWidth(t);
    ctx.lineTo(px, py + w);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(4, 62, 82, 0.15)';
  ctx.fill();
  ctx.restore();

  // 2. Translucent pectoral fins fluttering symmetrically
  const finBeat = Math.sin(swimPhase * 0.95) * 0.26;
  [-1, 1].forEach((side) => {
    const fy = spineY(0.28);
    ctx.save();
    ctx.translate(-length * 0.28, fy + side * length * 0.13);
    ctx.rotate(side * (0.58 + finBeat));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.06, side * length * 0.16, -length * 0.12, side * length * 0.18);
    ctx.quadraticCurveTo(-length * 0.16, side * length * 0.06, 0, 0);
    ctx.fillStyle = variety.fin;
    ctx.fill();
    if (variety.finRay) {
      ctx.strokeStyle = variety.finRay;
      ctx.lineWidth = 0.75;
      for (let r = -1; r <= 1; r++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-length * 0.03 + r * length * 0.035, side * length * 0.14);
        ctx.stroke();
      }
    }
    if (variety.finEdge) {
      ctx.strokeStyle = variety.finEdge;
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
    ctx.restore();
  });

  // 3. Flowing tail fin (rounded for clownfish/angelfish, forked for damselfish)
  const tailBaseY = spineY(0.95);
  const tailTipY = spineY(1.24);
  ctx.beginPath();
  ctx.moveTo(-length * 0.93, tailBaseY);
  if (variety.tailType === 'fork') {
    ctx.quadraticCurveTo(-length * 1.15, tailTipY - length * 0.2, -length * 1.28, tailTipY - length * 0.15);
    ctx.quadraticCurveTo(-length * 1.12, tailTipY, -length * 1.28, tailTipY + length * 0.15);
    ctx.quadraticCurveTo(-length * 1.15, tailTipY + length * 0.2, -length * 0.93, tailBaseY);
  } else {
    ctx.quadraticCurveTo(-length * 1.22, tailTipY - length * 0.22, -length * 1.22, tailTipY);
    ctx.quadraticCurveTo(-length * 1.22, tailTipY + length * 0.22, -length * 0.93, tailBaseY);
  }
  ctx.fillStyle = variety.tailColor || variety.fin;
  ctx.fill();
  if (variety.finRay) {
    ctx.strokeStyle = variety.finRay;
    ctx.lineWidth = 0.8;
    [-0.1, -0.05, 0, 0.05, 0.1].forEach((sp) => {
      ctx.beginPath();
      ctx.moveTo(-length * 0.94, tailBaseY);
      ctx.lineTo(-length * 1.19, tailTipY + length * sp);
      ctx.stroke();
    });
  }
  if (variety.finEdge) {
    ctx.strokeStyle = variety.finEdge;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // 4. Smooth continuous dorsal body
  const traceBody = () => {
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const px = -t * length;
      const py = spineY(t);
      const w = halfWidth(t);
      if (i === 0) ctx.moveTo(px + 2, py);
      else ctx.lineTo(px, py - w);
    }
    for (let i = segs; i >= 0; i--) {
      const t = i / segs;
      const px = -t * length;
      const py = spineY(t);
      const w = halfWidth(t);
      ctx.lineTo(px, py + w);
    }
    ctx.closePath();
  };

  traceBody();
  const bodyGrad = ctx.createLinearGradient(0, -length * 0.2, 0, length * 0.2);
  bodyGrad.addColorStop(0, variety.bodyEdge);
  bodyGrad.addColorStop(0.32, variety.body);
  bodyGrad.addColorStop(0.5, variety.body);
  bodyGrad.addColorStop(0.68, variety.body);
  bodyGrad.addColorStop(1, variety.bodyEdge);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // 5. Clipped tropical bands, iridescent scales & crisp 3D wet-skin sheen
  ctx.save();
  traceBody();
  ctx.clip();

  if (variety.bands) {
    variety.bands.forEach((b) => {
      const bx = -b.t * length;
      const by = spineY(b.t);
      if (b.border) {
        ctx.beginPath();
        ctx.ellipse(bx, by, length * (b.w + 0.02), length * 0.24, 0, 0, Math.PI * 2);
        ctx.fillStyle = b.border;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(bx, by, length * b.w, length * 0.24, 0, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
    });
  }

  if (variety.scales) {
    ctx.strokeStyle = variety.scales;
    ctx.lineWidth = 0.75;
    for (let row = -2; row <= 2; row++) {
      for (let col = 2; col <= 8; col++) {
        const t = col / 10;
        const sx = -t * length;
        const sy = spineY(t) + row * length * 0.044;
        ctx.beginPath();
        ctx.arc(sx, sy, length * 0.032, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }
    }
  }

  // Crisp cylindrical 3D dorsal sheen
  const grad = ctx.createLinearGradient(0, -length * 0.21, 0, length * 0.21);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.14)');
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.34)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.10)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(-length * 1.1, -length * 0.28, length * 1.2, length * 0.56);
  ctx.restore();

  // Crisp subtle body outline for definition against the water
  traceBody();
  ctx.strokeStyle = 'rgba(30, 58, 95, 0.14)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  // 6. Symmetrical top-down eyes with iris ring
  [-1, 1].forEach((side) => {
    const ey = spineY(0.1) + side * length * 0.105;
    const ex = -length * 0.1;
    const er = Math.max(1.8, length * 0.029);
    ctx.beginPath();
    ctx.arc(ex, ey, er * 1.28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fillStyle = '#090d16';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + er * 0.28, ey - er * 0.25, er * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  // 7. Undulating dorsal fin along the top ridge of the spine!
  ctx.beginPath();
  for (let i = 3; i <= 12; i++) {
    const t = i / segs;
    const px = -t * length;
    const py = spineY(t) + Math.sin(swimPhase - t * 4.5 + time * 1.5) * 1.6;
    if (i === 3) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = variety.dorsal;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

function wrapAngle(a) {
  while (a < -Math.PI) a += Math.PI * 2;
  while (a > Math.PI) a -= Math.PI * 2;
  return a;
}

// Interactive water simulation settings
const CELL = 8; // CSS px per simulation cell
const SIM_STEP = 1 / 120; // fixed physics step (seconds)
const WAVE_SPEED = 0.24; // wave propagation (stable < 0.5)
const VEL_DAMP = 0.991;
const HEIGHT_DAMP = 0.996;
const GRAD_SCALE = 2.8;

const OCEAN_PALETTES = {
  day: {
    mist: [0.92, 0.98, 0.99],
    mid: [0.68, 0.9, 0.93],
    deep: [0.42, 0.8, 0.86],
    abyss: [0.18, 0.56, 0.68],
  },
  sunset: {
    mist: [0.99, 0.94, 0.93],
    mid: [0.97, 0.79, 0.78],
    deep: [0.81, 0.65, 0.8],
    abyss: [0.54, 0.44, 0.66],
  },
  moonlight: {
    mist: [0.9, 0.94, 0.98],
    mid: [0.67, 0.79, 0.93],
    deep: [0.41, 0.59, 0.8],
    abyss: [0.22, 0.39, 0.6],
  },
};

export default function PondBackground({ theme = 'day' }) {
  const glCanvasRef = useRef(null);
  const overlayRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const overlay = overlayRef.current;
    if (!glCanvas || !overlay) return undefined;

    const ctx = overlay.getContext('2d');
    if (!ctx) return undefined;

    /* ---------- WebGL ocean setup ---------- */
    const gl = glCanvas.getContext('webgl', { alpha: false, antialias: false });
    let program = null;
    let uRes = null;
    let uTime = null;
    let uSimScale = null;
    let uDepth = null;
    let uColMist = null;
    let uColMid = null;
    let uColDeep = null;
    let uColAbyss = null;
    let simTex = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (vs && fs) {
        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
          const aPos = gl.getAttribLocation(program, 'a_pos');
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
          uRes = gl.getUniformLocation(program, 'u_res');
          uTime = gl.getUniformLocation(program, 'u_time');
          uSimScale = gl.getUniformLocation(program, 'u_simScale');
          uDepth = gl.getUniformLocation(program, 'u_depth');
          uColMist = gl.getUniformLocation(program, 'u_colMist');
          uColMid = gl.getUniformLocation(program, 'u_colMid');
          uColDeep = gl.getUniformLocation(program, 'u_colDeep');
          uColAbyss = gl.getUniformLocation(program, 'u_colAbyss');

          simTex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, simTex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
          gl.uniform1i(gl.getUniformLocation(program, 'u_sim'), 0);
        } else {
          program = null;
        }
      }
    }

    /* ---------- Sizing & water simulation buffers ---------- */
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let gw = 0;
    let gh = 0;
    let waterH = new Float32Array(0);
    let waterV = new Float32Array(0);
    let gradX = new Float32Array(0);
    let gradY = new Float32Array(0);
    let texData = new Uint8Array(0);
    let texAllocated = false;

    const allocSim = () => {
      gw = Math.ceil(width / CELL) + 2;
      gh = Math.ceil(height / CELL) + 2;
      const n = gw * gh;
      waterH = new Float32Array(n);
      waterV = new Float32Array(n);
      gradX = new Float32Array(n);
      gradY = new Float32Array(n);
      texData = new Uint8Array(n * 3).fill(128);
      texAllocated = false;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const glScale = 0.7;
      glCanvas.width = Math.max(1, Math.floor(width * glScale));
      glCanvas.height = Math.max(1, Math.floor(height * glScale));
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);

      overlay.width = Math.floor(width * dpr);
      overlay.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      allocSim();
    };
    resize();

    // Push the water surface down with a soft round "finger"
    const disturb = (px, py, radiusCells, amount) => {
      const cx = px / CELL;
      const cy = py / CELL;
      const r = Math.ceil(radiusCells * 2);
      const x0 = Math.max(1, Math.floor(cx - r));
      const x1 = Math.min(gw - 2, Math.ceil(cx + r));
      const y0 = Math.max(1, Math.floor(cy - r));
      const y1 = Math.min(gh - 2, Math.ceil(cy + r));
      const inv = 1 / (radiusCells * radiusCells);
      for (let y = y0; y <= y1; y++) {
        const dy = y + 0.5 - cy;
        const row = y * gw;
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - cx;
          const w = Math.exp(-(dx * dx + dy * dy) * inv);
          if (w > 0.01) waterH[row + x] -= amount * w;
        }
      }
    };

    const stepWater = () => {
      for (let y = 1; y < gh - 1; y++) {
        const row = y * gw;
        for (let x = 1; x < gw - 1; x++) {
          const i = row + x;
          const lap = waterH[i - 1] + waterH[i + 1] + waterH[i - gw] + waterH[i + gw] - 4 * waterH[i];
          waterV[i] = (waterV[i] + lap * WAVE_SPEED) * VEL_DAMP;
        }
      }
      for (let i = 0; i < waterH.length; i++) {
        let h = (waterH[i] + waterV[i]) * HEIGHT_DAMP;
        if (h > 4) h = 4;
        else if (h < -4) h = -4;
        waterH[i] = h;
      }
    };

    const encodeWater = () => {
      for (let y = 0; y < gh; y++) {
        const row = y * gw;
        const up = y > 0 ? row - gw : row;
        const down = y < gh - 1 ? row + gw : row;
        for (let x = 0; x < gw; x++) {
          const i = row + x;
          const l = x > 0 ? i - 1 : i;
          const r = x < gw - 1 ? i + 1 : i;
          const gx = (waterH[r] - waterH[l]) * 0.5;
          const gy = (waterH[down + x] - waterH[up + x]) * 0.5;
          gradX[i] = gx;
          gradY[i] = gy;
          const o = i * 3;
          texData[o] = Math.max(0, Math.min(255, 128 + gx * GRAD_SCALE * 127)) | 0;
          texData[o + 1] = Math.max(0, Math.min(255, 128 + gy * GRAD_SCALE * 127)) | 0;
          texData[o + 2] = Math.max(0, Math.min(255, 128 + waterH[i] * 0.5 * 127)) | 0;
        }
      }
    };

    const sampleGrad = (px, py) => {
      const cx = Math.max(0, Math.min(gw - 1, Math.floor(px / CELL)));
      const cy = Math.max(0, Math.min(gh - 1, Math.floor(py / CELL)));
      const i = cy * gw + cx;
      return [gradX[i] || 0, gradY[i] || 0];
    };

    /* ---------- Fish school (mixed sizes) ---------- */
    const fishSizes = [38, 88, 52, 98, 42, 76, 58, 92, 36, 68, 84, 46, 72];
    const fishList = fishSizes.map((size, idx) => {
      const angle = Math.random() * Math.PI * 2;
      const baseSpeed = 0.4 + (1 - (size - 36) / 64) * 0.38 + Math.random() * 0.12;
      return {
        x: width * (0.12 + Math.random() * 0.76),
        y: height * (0.12 + Math.random() * 0.76),
        angle,
        targetAngle: angle,
        angVel: 0,
        speed: baseSpeed,
        baseSpeed,
        length: size,
        swimPhase: Math.random() * Math.PI * 2,
        variety: REEF_FISH_VARIETIES[idx % REEF_FISH_VARIETIES.length],
        turnTimer: 1 + Math.random() * 3,
        scared: 0,
      };
    });

    /* ---------- Pointer tracking ---------- */
    const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false, lastMoveAt: 0 };
    let idleTimer = 0;

    const handlePointerMove = (clientX, clientY) => {
      if (!pointer.active) {
        pointer.sx = clientX;
        pointer.sy = clientY;
      }
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.active = true;
      pointer.lastMoveAt = performance.now();
    };

    const onMouseMove = (e) => handlePointerMove(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onMouseOut = (e) => {
      if (!e.relatedTarget) pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('mouseout', onMouseOut);

    const startMs = performance.now();
    let lastNow = startMs;
    let simAcc = 0;
    let animId;

    // Smoothly interpolated scroll depth & ocean color palette
    let smoothDepth = 0;
    const initPal = OCEAN_PALETTES[themeRef.current] || OCEAN_PALETTES.day;
    const curMist = [...initPal.mist];
    const curMid = [...initPal.mid];
    const curDeep = [...initPal.deep];
    const curAbyss = [...initPal.abyss];
    const lerpVec3 = (cur, target, t) => {
      cur[0] += (target[0] - cur[0]) * t;
      cur[1] += (target[1] - cur[1]) * t;
      cur[2] += (target[2] - cur[2]) * t;
    };

    const render = (now) => {
      const dt = Math.min(Math.max((now - lastNow) * 0.001, 0), 0.05);
      lastNow = now;
      const f = dt * 60; // frame-rate independent factor (1 at 60fps)
      const time = (now - startMs) * 0.001;

      /* --- 1. Hand-in-water: continuous smooth wake along the drag path --- */
      if (pointer.active) {
        const follow = 1 - Math.pow(1 - 0.35, f);
        const nx = pointer.sx + (pointer.x - pointer.sx) * follow;
        const ny = pointer.sy + (pointer.y - pointer.sy) * follow;
        const dx = nx - pointer.sx;
        const dy = ny - pointer.sy;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.3) {
          const speedPx = dist / Math.max(f, 0.001);
          const amount = 0.24 + Math.min(speedPx * 0.022, 0.55);
          const steps = Math.max(1, Math.ceil(dist / (CELL * 0.6)));
          for (let s = 1; s <= steps; s++) {
            disturb(pointer.sx + (dx * s) / steps, pointer.sy + (dy * s) / steps, 2.3, amount);
          }
        }
        pointer.sx = nx;
        pointer.sy = ny;

        // Resting finger: soft rings every ~1s
        if (now - pointer.lastMoveAt > 300) {
          idleTimer += dt;
          if (idleTimer > 1.1) {
            idleTimer = 0;
            disturb(pointer.sx, pointer.sy, 2.1, 1.15);
          }
        } else {
          idleTimer = 0.7;
        }
      }

      /* --- 2. Physics: fixed-step wave simulation --- */
      simAcc += dt;
      let steps = 0;
      while (simAcc >= SIM_STEP && steps < 4) {
        stepWater();
        simAcc -= SIM_STEP;
        steps += 1;
      }
      if (simAcc > SIM_STEP * 4) simAcc = 0;
      encodeWater();

      /* --- 4. Render WebGL ocean --- */
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetDepth = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const palLerp = 1 - Math.pow(0.92, f);
      smoothDepth += (targetDepth - smoothDepth) * palLerp;

      const targetPal = OCEAN_PALETTES[themeRef.current] || OCEAN_PALETTES.day;
      lerpVec3(curMist, targetPal.mist, palLerp);
      lerpVec3(curMid, targetPal.mid, palLerp);
      lerpVec3(curDeep, targetPal.deep, palLerp);
      lerpVec3(curAbyss, targetPal.abyss, palLerp);

      if (gl && program) {
        gl.bindTexture(gl.TEXTURE_2D, simTex);
        if (!texAllocated) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gw, gh, 0, gl.RGB, gl.UNSIGNED_BYTE, texData);
          texAllocated = true;
        } else {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RGB, gl.UNSIGNED_BYTE, texData);
        }
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
        gl.uniform1f(uTime, time);
        gl.uniform2f(uSimScale, width / (gw * CELL), height / (gh * CELL));
        gl.uniform1f(uDepth, smoothDepth);
        gl.uniform3fv(uColMist, curMist);
        gl.uniform3fv(uColMid, curMid);
        gl.uniform3fv(uColDeep, curDeep);
        gl.uniform3fv(uColAbyss, curAbyss);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      /* --- 5. 2D overlay --- */
      ctx.clearRect(0, 0, width, height);

      if (!program) {
        const fallback = ctx.createLinearGradient(0, 0, 0, height);
        fallback.addColorStop(0, '#2b8fa3');
        fallback.addColorStop(1, '#8fcfd8');
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, width, height);
      }

      const pointerMoving = pointer.active && now - pointer.lastMoveAt < 450;

      fishList.forEach((fish, idx) => {
        // Startle only when the hand moves nearby (still hand = calm fish)
        const pdx = fish.x - pointer.sx;
        const pdy = fish.y - pointer.sy;
        const pDist = Math.hypot(pdx, pdy);
        if (pointerMoving && pDist < 120 + fish.length * 0.5) {
          fish.targetAngle = Math.atan2(pdy, pdx);
          fish.scared = Math.min(1, fish.scared + 0.12 * f);
        } else {
          fish.scared = Math.max(0, fish.scared - 0.012 * f);
          fish.turnTimer -= dt;
          if (fish.turnTimer <= 0) {
            fish.targetAngle = fish.angle + (Math.random() - 0.5) * 1.4;
            fish.turnTimer = 1.4 + Math.random() * 2.6;
          }
        }

        // Personal space: gently avoid other fish
        for (let j = 0; j < fishList.length; j++) {
          if (j === idx) continue;
          const other = fishList[j];
          const ax = fish.x - other.x;
          const ay = fish.y - other.y;
          const minD = (fish.length + other.length) * 0.42;
          if (ax * ax + ay * ay < minD * minD) {
            fish.targetAngle = lerpAngle(fish.targetAngle, Math.atan2(ay, ax), 0.04 * f);
          }
        }

        // Soft boundaries: curve back toward the middle of the screen
        const margin = 70 + fish.length * 0.6;
        if (fish.x < margin || fish.x > width - margin || fish.y < margin || fish.y > height - margin) {
          const toCenter = Math.atan2(height * 0.5 - fish.y, width * 0.5 - fish.x);
          fish.targetAngle = lerpAngle(fish.targetAngle, toCenter, 0.06 * f);
        }

        // Smooth, momentum-based turning
        const diff = wrapAngle(fish.targetAngle - fish.angle);
        const turnGain = fish.scared > 0.2 ? 0.02 : 0.0045;
        fish.angVel += diff * turnGain * f;
        fish.angVel *= Math.pow(0.84, f);
        fish.angle = wrapAngle(fish.angle + fish.angVel * f);

        // Burst & glide rhythm
        const kick = 1 + Math.sin(fish.swimPhase * 0.5) * 0.15;
        const targetSpeed = fish.baseSpeed * kick + fish.scared * 2.6;
        fish.speed += (targetSpeed - fish.speed) * (1 - Math.pow(0.9, f));
        fish.x += Math.cos(fish.angle) * fish.speed * f;
        fish.y += Math.sin(fish.angle) * fish.speed * f;
        fish.x = Math.max(-60, Math.min(width + 60, fish.x));
        fish.y = Math.max(-60, Math.min(height + 60, fish.y));
        fish.swimPhase += (0.085 + fish.speed * 0.1) * f;

        // Fast-swimming fish leave a faint wake
        if (fish.speed > 1.8) disturb(fish.x, fish.y, 1.4, 0.012 * f);

        // Light refraction: fish wobble slightly as ripples pass over them
        const [gx, gy] = sampleGrad(fish.x, fish.y);
        ctx.globalAlpha = 0.93;
        drawTopDownReefFish(ctx, { ...fish, x: fish.x - gx * 8, y: fish.y - gy * 8 }, time);
        ctx.globalAlpha = 1;
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('mouseout', onMouseOut);
      if (gl && simTex) gl.deleteTexture(simTex);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <canvas
        ref={glCanvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
      <canvas
        ref={overlayRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
