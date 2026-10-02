/**
 * Procedural *solid* wood: every fragment is mapped back into the log it was
 * sawn from (pith along +Z, millimetres), so end grain, faces and edges are
 * always anatomically consistent — rings, heartwood/sapwood, vessels, parenchyma,
 * rays, gum, knots and figure.
 */

export const woodUniformsGlsl = /* glsl */ `
uniform mat4 uBoardToLog;
uniform mat3 uLogToObj;
uniform vec3 uHeart;
uniform vec3 uSap;
uniform vec3 uLate;
uniform vec3 uRayCol;
uniform vec3 uRayTanCol;
uniform vec3 uRayEndCol;
uniform vec3 uBark;
uniform float uHeartR;
uniform float uLogR;
uniform float uHeartBand;
uniform float uHeartIrreg;
uniform float uHeartLobe;
uniform float uHeartEdge;
uniform float uRingW;
uniform float uLateFrac;
uniform float uTransW;
uniform float uPorosity;
uniform float uEarlyPore;
uniform float uLatePore;
uniform float uPoreSpacing;
uniform float uPoreDensity;
uniform float uPoreContrast;
uniform float uPoreMult;
uniform float uLateDrop;
uniform float uInitRow;
uniform float uLwMode;
uniform float uLwTract;
uniform float uLwTractW;
uniform float uLwSp;
uniform float uLwRad;
uniform float uLwGrade;
uniform float uTylFill;
uniform vec3 uTylCol;
uniform float uTylColAmt;
uniform float uHaloK;
uniform float uHaloKEarly;
uniform float uHaloConfl;
uniform vec3 uParCol;
uniform float uMargW;
uniform vec3 uMargCol;
uniform float uMargAmt;
uniform float uMargMode;
uniform float uDiffPar;
uniform vec3 uDiffParCol;
uniform float uConifer;
uniform float uRayVis;
uniform float uRayH;
uniform float uRayW;
uniform float uRaySpacing;
uniform float uRayNode;
uniform float uSeed;
uniform vec4 uWave;
uniform float uWavePhase;
uniform vec3 uFiberObj;
uniform vec3 uTint;
uniform float uTintAmt;
uniform float uFigure;
uniform float uRibbon;
uniform float uRibbonPer;
uniform float uCurlChance;
uniform float uCurlLen;
uniform float uGum;
uniform vec3 uGumCol;
uniform float uFleck;
uniform float uStreak;
uniform vec3 uStreakCol;
uniform vec3 uStreakCol2;
uniform float uKnots;
uniform float uKnotRmax;
uniform float uKnotDeath;
uniform float uKnotSpacing;
uniform vec3 uKnotCol;
uniform float uBump;
uniform float uFocus;
uniform float uFocusAmt;
uniform vec3 uFocusCol;
uniform vec3 uRayVisFace;
uniform float uPoreLongVis;
uniform float uStory;
uniform vec3 uLwTractCol;
uniform float uLwTractAmt;
varying vec3 vObjPos;
varying vec3 vObjNormal;
varying vec3 vAxX;
varying vec3 vAxY;
varying vec3 vAxZ;
`;

export const woodVertexGlsl = /* glsl */ `
vObjPos = position;
vObjNormal = normal;
vAxX = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
vAxY = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
vAxZ = normalize((modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
`;

export const woodFunctionsGlsl = /* glsl */ `
uvec3 wPcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 wHash(vec3 p) {
  ivec3 i = ivec3(floor(p)) + ivec3(int(uSeed) * 7919 + 65536);
  return vec3(wPcg3d(uvec3(i))) * (1.0 / 4294967295.0);
}
float wNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = wHash(i).x;
  float b = wHash(i + vec3(1.0, 0.0, 0.0)).x;
  float c = wHash(i + vec3(0.0, 1.0, 0.0)).x;
  float d = wHash(i + vec3(1.0, 1.0, 0.0)).x;
  float e = wHash(i + vec3(0.0, 0.0, 1.0)).x;
  float g = wHash(i + vec3(1.0, 0.0, 1.0)).x;
  float h = wHash(i + vec3(0.0, 1.0, 1.0)).x;
  float k = wHash(i + vec3(1.0, 1.0, 1.0)).x;
  return mix(mix(mix(a, b, u.x), mix(c, d, u.x), u.y), mix(mix(e, g, u.x), mix(h, k, u.x), u.y), u.z);
}
float wFbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    s += a * wNoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s / 0.875;
}
// pixel footprint along the fibres (mm): long, thin features along Z alias at grazing angles
float wFz = 0.0;
// 0 when a feature of length lenMm along the grain is well resolved, 1 when it is sub-pixel
float wZFar(float lenMm) {
  return smoothstep(0.3 * lenMm, 1.0 * lenMm, wFz);
}

// integral of the periodic latewood indicator (latewood = last uLateFrac of each ring)
float wLateInt(float x) {
  return floor(x) * uLateFrac + clamp(fract(x) - (1.0 - uLateFrac), 0.0, uLateFrac);
}

// 1D box-filtered coverage of the interval [-w, w] by a pixel of width px centred at d.
float wCover(float d, float w, float px) {
  float lo = max(-w, d - 0.5 * px);
  float hi = min(w, d + 0.5 * px);
  return clamp((hi - lo) / px, 0.0, 1.0);
}
// log-space direction -> view space (for figure that shifts with the viewing angle)
vec3 wToView(vec3 logDir) {
  vec3 o = uLogToObj * logDir;
  return normalize(o.x * vAxX + o.y * vAxY + o.z * vAxZ);
}

/**
 * One layer of vessels. Returns (open pore cover, parenchyma halo, tylosed pore cover).
 * mode 0 ring-porous earlywood band · 1 ring-porous latewood · 2 semi-ring-porous ·
 * 3 diffuse-porous · 4 conifer resin canals.
 * Size / probability are decided by the ring phase at the pore's OWN centre.
 */
vec4 woodPores(vec3 q, float rc, vec2 dir, float px, float heart, float spacing, float prob, int mode, float zoneMm) {
  vec2 cs = vec2(spacing);
  float csz = mode == 4 ? 110.0 : 28.0;
  vec2 g = q.xy / cs;
  vec2 gi = floor(g);
  float open = 0.0;
  float filled = 0.0;
  float halo = 0.0;
  float bowl = 0.0;
  float zoneF = zoneMm / uRingW;
  for (int dx = -1; dx <= 1; dx++) {
    for (int dy = -1; dy <= 1; dy++) {
      vec2 c = gi + vec2(float(dx), float(dy));
      float colOff = wHash(vec3(c, 11.0 + float(mode))).x;
      float zz = q.z / csz + colOff;
      float zi = floor(zz);
      float zf = fract(zz);
      vec3 h = wHash(vec3(c + vec2(zi * 17.0, zi * 5.0), zi + 29.0 + float(mode) * 7.0));
      vec2 center = (c + 0.15 + 0.7 * h.xy) * cs;
      float fc = fract(rc + dot(dir, center - q.xy) / uRingW);
      float posMm = fc * uRingW;
      float jitter = (h.z - 0.5) * 0.35 * zoneMm;
      float rad;
      float p = prob;
      float mult = 1.0;
      if (mode == 0) {
        if (posMm > zoneMm + jitter) continue;
        rad = uEarlyPore * (0.75 + 0.5 * h.x);
      } else if (mode == 1) {
        if (posMm < zoneMm + jitter) continue;
        float fL = clamp((fc - zoneF) / max(1.0 - zoneF, 0.05), 0.0, 1.0);
        rad = uLatePore * (0.7 + 0.6 * h.x);
        if (uLwMode > 0.5) {
          // oak latewood: pores only inside radial tracts (red: thin solitary lines, white: flames)
          float rC = length(center);
          float tc = atan(center.y, center.x) * rC;
          float ti = floor(tc / uLwTract);
          float ring = floor(rc + dot(dir, center - q.xy) / uRingW);
          float tcent = (ti + 0.3 + 0.4 * wHash(vec3(ti, ring, 3.0)).x) * uLwTract;
          float w = uLwTractW * uLwTract * (0.3 + fL);
          if (abs(tc - tcent) > w) continue;
          rad = uLwRad * mix(1.0, uLwGrade, fL) * (0.8 + 0.4 * h.x);
        } else {
          mult = 1.0 + floor(pow(fract(h.x * 3.7), 1.5) * (uPoreMult + 0.999));
        }
      } else if (mode == 2) {
        rad = mix(uEarlyPore, uLatePore, fc) * (0.75 + 0.5 * h.x);
        p = prob * mix(1.0, 0.65, fc);
        if (uInitRow > 0.5 && fc < 0.08) { p = 1.0; rad *= 1.4; }
        mult = 1.0 + floor(pow(fract(h.x * 3.7), 1.5) * (uPoreMult + 0.999));
      } else if (mode == 3) {
        rad = uEarlyPore * (0.75 + 0.5 * h.x);
        if (fc > 1.0 - uLateFrac) { p *= uLateDrop; rad *= mix(0.6, 1.0, uLateDrop); }
        mult = 1.0 + floor(pow(fract(h.x * 3.7), 1.5) * (uPoreMult + 0.999));
      } else {
        rad = 0.06 * (0.8 + 0.4 * h.x);
        p = prob * (0.5 + fc);
      }
      if (fract(h.z * 7.13) > p) continue;
      float taper = smoothstep(0.0, 0.25, zf) * (1.0 - smoothstep(0.75, 1.0, zf));
      // radial multiples: touching pores in a radial chain ~ a capsule
      vec2 cdir = normalize(center + vec2(1e-3));
      vec2 ba = cdir * min((mult - 1.0) * 2.05 * rad, 0.8 * spacing);
      vec2 pa = q.xy - center;
      float hs = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
      vec2 dv = pa - ba * hs;
      float cov = wCover(length(dv), rad * taper, px);
      bool plugged = fract(h.y * 5.31) < uTylFill * heart;
      if (plugged) filled = max(filled, cov);
      else open = max(open, cov);
      // smooth rounded depression for the relief (plugged pores are shallow)
      float u = clamp(length(dv) / max(rad * taper * 1.25, 1e-4), 0.0, 1.0);
      bowl = max(bowl, (1.0 - u * u) * (1.0 - u * u) * (plugged ? 0.25 : 1.0));
      if (mode == 4) {
        // resin-stained tissue around the canal: what shows as a brown line on the faces
        halo = max(halo, wCover(length(dv), rad * 4.0 * taper, px));
      } else if (uHaloK > 0.0) {
        float K = mode == 0 ? uHaloKEarly : uHaloK;
        float confl = fc > 0.75 ? uHaloConfl : 1.0;
        float dr = dot(dv, cdir);
        float dt = dot(dv, vec2(-cdir.y, cdir.x)) / confl;
        halo = max(halo, wCover(length(vec2(dr, dt)), rad * K * taper, px));
      }
    }
  }
  // far away: fall back to the average darkening of this layer
  float r0 = mode == 1 ? (uLwMode > 0.5 ? uLwRad : uLatePore) : uEarlyPore;
  float avg = clamp(prob * 3.14159 * r0 * r0 / (spacing * spacing) * 1.6, 0.0, 0.6);
  // diffuse / semi-ring woods: the species colour already is the far-away look
  if (mode == 2 || mode == 3) avg = 0.0;
  // also filter along the grain: at grazing angles one pixel spans many vessel segments
  float far = max(smoothstep(0.6, 1.6, px / spacing), wZFar(csz * 0.5));
  float tf = uTylFill * heart;
  float haloOn = mode == 4 ? 1.0 : step(0.001, uHaloK);
  float haloAvg = clamp(avg * (mode == 4 ? 16.0 : 0.8), 0.0, 0.5);
  // relief only while a pore spans a few pixels, otherwise it is just noise
  float bowlOn = clamp(2.0 * r0 / px - 1.0, 0.0, 1.0) * (1.0 - far);
  return vec4(mix(open, avg * (1.0 - tf), far), mix(halo, haloAvg * haloOn, far), mix(filled, avg * tf, far), bowl * bowlOn);
}

/** Small lens / spindle inclusion aligned with the fibres (gum pockets, pith flecks). */
float woodInclusion(vec3 q, float rc, vec2 dir, float px, vec3 cell, float prob, vec2 lenR, vec2 wrR, vec2 wtR, float salt, bool snap) {
  vec3 gi = floor(q / cell);
  vec3 h = wHash(gi + vec3(71.0, 13.0, salt));
  if (h.x >= prob) return 0.0;
  vec3 c = (gi + 0.25 + 0.5 * wHash(gi + 17.0 + salt)) * cell;
  vec2 cdir = normalize(c.xy + vec2(1e-3));
  if (snap) {
    float rcC = rc + dot(dir, c.xy - q.xy) / uRingW;
    c.xy += cdir * (floor(rcC + 0.5) - rcC) * uRingW * 0.9;
  }
  vec3 d = q - c;
  float dr = dot(d.xy, cdir);
  float dt = dot(d.xy, vec2(-cdir.y, cdir.x));
  float len = mix(lenR.x, lenR.y, h.y * h.y);
  float wr = mix(wrR.x, wrR.y, h.z);
  float wt = mix(wtR.x, wtR.y, h.z);
  float e = sqrt((dr / wr) * (dr / wr) + (dt / wt) * (dt / wt) + (d.z / len) * (d.z / len));
  float edge = clamp(px / wr, 0.08, 1.0);
  return (1.0 - smoothstep(1.0 - edge, 1.0 + edge, e)) * min(1.0, 1.4 * wr / px + 0.2);
}

/** Branches from the pith: returns (inside, distance to branch axis, encased(dead), ring bulge mm). */
vec4 woodKnots(vec3 p) {
  vec4 res = vec4(0.0, 1e3, 0.0, 0.0);
  if (uKnots <= 0.0) return res;
  float wz = floor(p.z / uKnotSpacing);
  for (int wi = -1; wi <= 0; wi++) {
    float zc = wz + float(wi);
    for (int bi = 0; bi < 5; bi++) {
      vec3 h = wHash(vec3(zc, float(bi), 91.0));
      if (h.x > uKnots) continue;
      float phi = (h.y + float(bi) * 0.2) * 6.2831853;
      float z0 = (zc + 0.3 + 0.4 * h.z) * uKnotSpacing;
      vec3 b = normalize(vec3(cos(phi), sin(phi), 0.3 + 0.4 * h.x));
      vec3 op = p - vec3(0.0, 0.0, z0);
      float s = dot(op, b);
      if (s <= 0.0) continue;
      float d = length(op - b * s);
      float R = min(s * 0.09, uKnotRmax);
      res.w += R * 1.2 * exp(-(d * d) / (4.0 * R * R + 1e-3));
      if (d < R && d < res.y) {
        res.x = 1.0;
        res.y = d;
        res.z = s > uKnotDeath * uLogR ? 1.0 : 0.0;
      }
    }
  }
  return res;
}

/** All hardwood vessel layers of this species at a point. */
vec4 woodAllPores(vec3 q, float rc, vec2 dir, float px, float heart) {
  if (uPorosity < 0.5) {
    float zoneMm = min(1.3, uRingW * 0.38);
    vec4 E = woodPores(q, rc, dir, px, heart, max(uEarlyPore * 2.5, 0.12), 0.92, 0, zoneMm);
    float lsp = uLwMode > 0.5 ? uLwSp : max(uLatePore * 4.0 + 0.25, 0.3);
    float lprob = uLwMode > 0.5 ? 0.9 : uPoreDensity * 0.5;
    vec4 Lt = woodPores(q, rc, dir, px, heart, lsp, lprob, 1, zoneMm);
    return max(E, Lt);
  } else if (uPorosity < 1.5) {
    return woodPores(q, rc, dir, px, heart, uPoreSpacing, uPoreDensity, 2, 0.0);
  } else if (uEarlyPore > 0.001) {
    return woodPores(q, rc, dir, px, heart, uPoreSpacing, uPoreDensity, 3, 0.0);
  }
  return vec4(0.0);
}

/** Bump mapping on an unparametrised surface (Mikkelsen 2010); h in view-space units. */
vec3 woodBump(vec3 pos, vec3 n, float h) {
  vec3 dpdx = dFdx(pos);
  vec3 dpdy = dFdy(pos);
  float dhdx = dFdx(h);
  float dhdy = dFdy(h);
  vec3 r1 = cross(dpdy, n);
  vec3 r2 = cross(n, dpdx);
  float det = dot(dpdx, r1);
  vec3 grad = sign(det) * (dhdx * r1 + dhdy * r2);
  return normalize(abs(det) * n - grad);
}

// surface relief (mm) of the last woodSample(), consumed by the normal perturbation
float woodHeight = 0.0;

// Returns rgb colour and roughness in .a
vec4 woodSample(vec3 objPos, vec3 objNormal) {
  vec3 p = (uBoardToLog * vec4(objPos, 1.0)).xyz;
  // Wavy / reversing grain: fibres follow p = q + dir * A sin(kz)
  float wv = uWave.z * sin(6.2831853 * p.z / max(uWave.w, 1.0) + uWavePhase);
  vec3 q = p;
  q.xy -= uWave.xy * wv;

  vec3 fw3 = fwidth(q);
  float px = max(max(fw3.x, fw3.y), max(fw3.z * 0.15, 1e-4));
  wFz = fw3.z;
  vec3 nL = normalize(mat3(uBoardToLog) * objNormal);

  float r = length(q.xy);
  vec2 dir = r > 1e-4 ? q.xy / r : vec2(1.0, 0.0);
  vec2 tdir = vec2(-dir.y, dir.x);
  float theta = atan(q.y, q.x);
  float tArc = theta * r;

  vec4 knot = woodKnots(q);

  // ---- growth rings -------------------------------------------------------
  float wob = (wFbm(vec3(dir * 2.2, q.z * 0.004 + uSeed * 0.37)) - 0.5) * (1.2 + r * 0.05)
            + (wNoise(vec3(dir * 9.0, q.z * 0.02)) - 0.5) * (0.25 + r * 0.008);
  float rr = r + wob - knot.w;
  float rc = rr / uRingW;
  rc += 0.9 * (wNoise(vec3(rc * 0.12, uSeed * 0.1, 0.5)) - 0.5);
  float f = fract(rc);
  float ringId = floor(rc);
  float dB = min(f, 1.0 - f) * uRingW;
  float lw = smoothstep(1.0 - uLateFrac - uTransW, 1.0 - uLateFrac + uTransW * 0.25, f);
  float ringPx = max(fwidth(rc), 1e-4);
  // exact box filter of the latewood band over the pixel: no ring moiré at a distance
  float lwBox = (wLateInt(rc + 0.75 * ringPx) - wLateInt(rc - 0.75 * ringPx)) / (1.5 * ringPx);
  lw = mix(lw, lwBox, smoothstep(0.04, 0.2, ringPx));

  // ---- heartwood / sapwood (true heart follows rings; false heart is lobed) --
  float irr = uHeartIrreg * 2.0 * (wFbm(vec3(dir * 1.2, q.z / 250.0 + 7.0)) - 0.5);
  float lobes = uHeartLobe * pow(abs(sin(5.0 * theta + 3.0 * wNoise(vec3(dir * 0.8, q.z / 300.0)))), 4.0);
  float hb = uHeartR * (1.0 + (wNoise(vec3(dir * 1.6, q.z * 0.002 + 5.0)) - 0.5) * 0.09 + irr + lobes);
  float heart = 1.0 - smoothstep(hb - uHeartBand, hb + uHeartBand, r);
  vec3 lateRatio = clamp(uLate / max(uHeart, vec3(0.01)), vec3(0.0), vec3(1.4));
  vec3 early = mix(uSap, uHeart, heart);
  vec3 late = mix(uSap * lateRatio, uLate, heart);
  vec3 col = mix(early, late, lw);
  col *= 1.0 - uHeartEdge * 0.35 * (1.0 - smoothstep(0.0, 1.5, abs(r - hb)));

  // per-ring and long streak variation, fine fibres along Z
  col *= 1.0 + 0.1 * (wHash(vec3(ringId, 3.0, 1.0)).x - 0.5) * (1.0 - smoothstep(0.08, 0.3, ringPx));
  col *= 0.92 + 0.16 * wFbm(vec3(q.xy * 0.06, q.z * 0.004));
  col *= 0.95 + 0.1 * mix(wNoise(vec3(q.xy * 1.6, q.z * 0.035)), 0.5, smoothstep(0.3, 0.9, px * 1.6));
  col *= 1.0 - uFigure * 0.12 * smoothstep(0.55, 0.9, wNoise(vec3(q.xy * 0.02, q.z * 0.05)));

  // mineral streaks (maple, poplar, walnut)
  if (uStreak > 0.0) {
    float sm = smoothstep(0.75, 0.9, wNoise(vec3(tArc / 4.0, rc * 0.8, q.z / 80.0))) * uStreak * (0.3 + 0.7 * heart);
    vec3 sc = mix(uStreakCol, uStreakCol2, step(0.5, wNoise(vec3(tArc / 30.0, rc * 0.1, q.z / 400.0))));
    col = mix(col, sc, sm * 0.75);
  }

  // marginal parenchyma: a line at the ring boundary
  if (uMargAmt > 0.0) {
    float line = mix(wCover(dB, uMargW, px), 2.0 * uMargW / uRingW, smoothstep(0.1, 0.35, ringPx));
    if (uMargMode > 0.5 && uMargMode < 1.5) line *= step(0.6, wNoise(vec3(tArc / 1.5, ringId, q.z / 10.0)));
    if (uMargMode > 1.5) line *= step(wHash(vec3(ringId, 9.0, 2.0)).x, 0.5);
    col = mix(col, uMargCol, uMargAmt * line);
  }

  float rough = 0.58;
  float rayM = 0.0;
  float gumM = 0.0;

  // ---- vessels (pores) -----------------------------------------------------
  // view vector, needed for pore parallax and for figure
  vec3 V = normalize(vViewPosition);
  vec3 Lv = normalize((viewMatrix * vec4(normalize(vec3(4.0, 7.0, 3.0)), 0.0)).xyz);
  vec3 H = normalize(Lv + V);
  vec3 Vlog = normalize(mat3(uBoardToLog) * vec3(dot(V, vAxX), dot(V, vAxY), dot(V, vAxZ)));
  float hgt = 0.0;
  vec4 P = vec4(0.0);
  if (uConifer > 0.5) {
    // resin canals: dots on the end grain, fine brown lines on the faces
    vec4 C = woodPores(q, rc, dir, px, heart, 1.2, 0.5, 4, 0.0);
    float endC = smoothstep(0.6, 0.85, abs(nL.z));
    vec3 faceResin = vec3(0.195, 0.076, 0.018);
    col = mix(col, faceResin, clamp(C.x * 0.85 + C.y * 0.4, 0.0, 1.0) * (1.0 - endC));
    col = mix(col, vec3(0.83, 0.75, 0.58), C.y * 0.6 * endC);
    col = mix(col, vec3(0.12, 0.07, 0.03), C.x * 0.7 * endC);
    rough = mix(rough, 0.3, C.x);
    hgt -= 0.03 * C.w;
  } else {
    P = woodAllPores(q, rc, dir, px, heart);
  }
  // relief & parallax only on end grain (bout); vessel lines on faces per species
  float endMask = smoothstep(0.6, 0.85, abs(nL.z));
  float pv = mix(uPoreLongVis, 1.0, endMask);
  P.xz *= pv;
  // paratracheal parenchyma haloes (ash, sapele)
  col = mix(col, uParCol, 0.6 * P.y * (1.0 - max(P.x, P.z)));
  // open pores: the shadowed inside of the same wood — darker and more saturated, not black
  vec3 deep = pow(max(col, vec3(1e-4)), vec3(1.45)) * 0.5;
  vec3 voidCol = mix(col, deep, 0.92 * uPoreContrast);
  // grazing views look deeper into the holes
  float nv = abs(dot(nL, Vlog));
  voidCol *= mix(0.7, 1.0, nv);
  vec3 wallCol = mix(col, voidCol, 0.45);
  float bottom = P.x;
  float wall = 0.0;
  if (P.x > 0.001 && px < 0.035 && endMask > 0.0) {
    // one-step parallax: follow the view ray 0.15 mm down; where it leaves the pore we see its wall
    vec3 vt = Vlog - nL * dot(Vlog, nL);
    vec3 off = -vt / max(nv, 0.25) * 0.15;
    vec4 P2 = woodAllPores(q + off, rc + dot(dir, off.xy) / uRingW, dir, px, heart);
    bottom = mix(P.x, P.x * P2.x * pv, endMask);
    wall = P.x * (1.0 - P2.x * pv) * endMask;
  }
  vec3 plug = mix(col * 1.15 + vec3(0.012), uTylCol, uTylColAmt) * (0.9 + 0.25 * wNoise(q * 40.0));
  col = mix(col, wallCol, wall);
  col = mix(col, voidCol, bottom);
  col = mix(col, plug, P.z * 0.8);
  rough = mix(rough, 0.85, P.x);
  rough = mix(rough, 0.25, P.z);
  hgt -= 0.14 * P.w;
  // raised grain: soft ridges where the latewood is, faded out once rings get too fine
  float ridge = smoothstep(1.0 - uLateFrac - 0.15, 1.0 - uLateFrac + 0.1, f) * (1.0 - smoothstep(0.9, 1.0, f));
  hgt += ridge * (uConifer > 0.5 ? 0.07 : 0.022) * (1.0 - smoothstep(0.08, 0.3, ringPx));
  // fibre texture along the grain, only while resolvable
  hgt += 0.006 * (wNoise(vec3(q.xy * 3.0, q.z * 0.08)) - 0.5) * (1.0 - smoothstep(0.08, 0.3, px));

  if (uLwTractAmt > 0.0 && uPorosity < 0.5) {
    float zoneMm = min(1.3, uRingW * 0.38);
    float zoneF = zoneMm / uRingW;
    if (f > zoneF) {
      float fL = clamp((f - zoneF) / max(1.0 - zoneF, 0.05), 0.0, 1.0);
      float ti = floor(tArc / uLwTract);
      float tcent = (ti + 0.3 + 0.4 * wHash(vec3(ti, ringId, 3.0)).x) * uLwTract;
      float w = uLwTractW * uLwTract * (0.3 + fL);
      float inT = 1.0 - smoothstep(w * 0.7, w, abs(tArc - tcent));
      col = mix(col, uLwTractCol, uLwTractAmt * inT * (1.0 - smoothstep(0.5 * w, 1.5 * w, px)));
    }
  }

  // diffuse-in-aggregate parenchyma: short tangential lines, visible only with a lens
  if (uDiffPar > 0.0) {
    float lensOnly = smoothstep(0.02, 0.006, px);
    if (lensOnly > 0.0) {
      float sp = 0.2;
      float li = floor(rr / sp);
      float dl = abs(fract(rr / sp) - 0.5) * sp;
      float brk = step(0.45, wNoise(vec3(tArc / 0.4, li, q.z / 50.0)));
      float lm = wCover(dl, 0.012, px) * brk * lensOnly * uDiffPar;
      if (uPorosity < 0.5) lm *= smoothstep(0.2, 0.5, lw);
      col = mix(col, uDiffParCol, lm);
    }
  }

  // ---- rays (rayons médullaires) -------------------------------------------
  if (uRayVis > 0.001 && r > 1.5) {
    float Rc = 34.0;
    float ri = floor(r / Rc);
    float rMid = (ri + 0.5) * Rc;
    float t = theta * rMid;
    float ti = floor(t / uRaySpacing);
    vec3 h1 = wHash(vec3(ri, ti, 7.0));
    float Hc = uStory > 0.0 ? uStory : uRayH * 1.7;
    // storied rays sit in common tiers (ripple marks); others are staggered
    float zz = q.z / Hc + (uStory > 0.0 ? 0.0 : h1.z);
    float zi = floor(zz);
    vec3 h2 = wHash(vec3(ri * 13.0 + ti, zi, 3.0));
    float tc = (ti + 0.25 + 0.5 * h1.x) * uRaySpacing;
    // lognormal-ish ray heights
    float hh = clamp(0.3 * exp(0.9 * (h2.y - 0.5)), 0.12, 0.48);
    float dz = (fract(zz) - 0.5) / hh;
    float ww = uRayW * (0.45 + 0.9 * h2.z);
    // noded rays swell where they cross the ring boundary
    ww *= 1.0 + uRayNode * exp(-dB / 0.15);
    float shape = sqrt(max(0.0, 1.0 - dz * dz));
    float rs = ri * Rc + h1.y * Rc * 0.35;
    float re = (ri + 1.0) * Rc - h2.x * Rc * 0.35;
    float inR = smoothstep(rs, rs + 0.5, r) * (1.0 - smoothstep(re - 0.5, re, r));
    float ray = wCover(abs(t - tc), ww * shape, px) * inR;
    float tiny = wCover(abs(fract(t / (uRaySpacing * 0.33) + h2.x) - 0.5) * uRaySpacing * 0.33, uRayW * 0.2, px)
      * step(0.5, wHash(vec3(floor(t / (uRaySpacing * 0.33)), floor(q.z / (uRayH * 0.5)), 5.0)).x);
    ray = max(ray, tiny * 0.45);
    // at grazing angles along the grain, replace individual rays by their average
    float rayAvg = clamp(1.3 * uRayW / uRaySpacing, 0.0, 0.5) + 0.08;
    ray = mix(ray, rayAvg * inR, max(wZFar(uRayH), smoothstep(0.5, 1.5, px / uRaySpacing)));
    // colour & visibility depend on the face: end grain, flat-sawn (tangential), quartersawn (radial)
    float endL = abs(nL.z);
    float quarter = abs(dot(nL.xy, tdir)) / max(length(nL.xy), 1e-4) * (1.0 - endL);
    float visF = mix(mix(uRayVisFace.y, uRayVisFace.z, quarter), uRayVisFace.x, endL);
    ray *= uRayVis * visF * step(r, uLogR);
    vec3 rayC = col * mix(mix(uRayTanCol, uRayCol, quarter), uRayEndCol, endL);
    col = mix(col, rayC, ray * 0.9);
    rayM = ray;
    hgt += 0.012 * ray * (1.0 - wZFar(uRayH));
    rough = mix(rough, mix(0.6, 0.25, quarter), ray);
  }

  // ---- figure that moves with the light: moiré / fiddleback, ribbon stripe ------
  // Fibres undulate (curl: in and out of the face along the length; ribbon: sideways,
  // alternating by growth layers). Each fibre reflects an anisotropic (Kajiya-Kay) sheen,
  // so bands swap between bright and dark as the board or the viewer moves.
  if (uRibbon > 0.0) {
    float a = 0.3 * uRibbon * sin(6.2831853 * r / uRibbonPer + 2.0 * wNoise(vec3(dir * 2.0, q.z * 0.003)));
    vec3 fv = wToView(normalize(vec3(tdir * a, 1.0)));
    float fh = dot(fv, H);
    float sheen = pow(sqrt(max(0.0, 1.0 - fh * fh)), 24.0);
    col *= mix(1.0, mix(0.82, 1.4, sheen), 1.0 - smoothstep(0.2 * uRibbonPer, 0.6 * uRibbonPer, px));
    rough = mix(rough, 0.28, sheen * 0.6);
  }
  if (uCurlChance > 0.0) {
    float figured = step(1.0 - uCurlChance, fract(uSeed * 0.6180339 + 0.37));
    if (figured > 0.5) {
      // irregular ripples: wavelength and phase wander across the board
      float ph = 6.2831853 * q.z / (uCurlLen * (0.85 + 0.3 * wNoise(vec3(q.xy * 0.02, q.z * 0.004))))
        + 3.0 * wNoise(vec3(q.xy * 0.035, q.z * 0.01));
      float a = 0.38 * sin(ph) * (0.6 + 0.4 * wNoise(vec3(q.xy * 0.05, q.z * 0.02 + 4.0)));
      vec3 fv = wToView(normalize(vec3(dir * a, 1.0)));
      float fh = dot(fv, H);
      float sheen = pow(sqrt(max(0.0, 1.0 - fh * fh)), 9.0);
      col *= mix(1.0, mix(0.86, 1.32, sheen), 1.0 - wZFar(uCurlLen));
      rough = mix(rough, 0.25, sheen * 0.7);
    }
  }

  // ---- inclusions: gum / resin pockets, pith flecks --------------------------
  if (uGum > 0.001 && r < uLogR) {
    float patchy = smoothstep(0.3, 0.62, wNoise(q * vec3(0.015, 0.015, 0.005) + 3.7));
    float g = woodInclusion(q, rc, dir, px, vec3(5.0, 5.0, 30.0), uGum * patchy * (0.35 + 0.65 * heart),
      vec2(2.5, 13.0), vec2(0.3, 0.75), vec2(0.8, 1.8), 5.0, true);
    g *= 1.0 - 0.7 * wZFar(6.0);
    col = mix(col, uGumCol, g * 0.92);
    gumM = g;
    rough = mix(rough, 0.18, g);
  }
  if (uFleck > 0.0 && r < uLogR) {
    float fl = woodInclusion(q, rc, dir, px, vec3(6.0, 6.0, 160.0), uFleck * 6.0,
      vec2(20.0, 60.0), vec2(0.3, 0.8), vec2(1.0, 3.0), 23.0, false);
    col = mix(col, col * 0.45 + vec3(0.02, 0.01, 0.0), fl * 0.8);
  }

  // ---- knots ---------------------------------------------------------------
  if (knot.x > 0.5 && r < uLogR) {
    float kr = fract(knot.y / (uRingW * 0.7));
    vec3 kc = mix(uKnotCol, uKnotCol * 0.6, smoothstep(0.55, 0.9, kr));
    if (knot.z > 0.5) {
      // dead (encased) knot: dark and ringed by bark
      kc *= 0.55;
      kc = mix(kc, vec3(0.025, 0.014, 0.007), smoothstep(uKnotRmax * 0.8, uKnotRmax * 0.95, knot.y));
    }
    col = kc;
    rough = 0.45;
    hgt += 0.015;
  }

  // ---- pith, bark ------------------------------------------------------------
  col = mix(col, col * 0.55, 1.0 - smoothstep(0.8, 2.2, r));
  float innerBark = smoothstep(uLogR - 0.5, uLogR + 0.5, r);
  vec3 bark = uBark * (0.6 + 0.6 * wFbm(vec3(dir * 25.0, q.z * 0.02)));
  bark = mix(bark * 1.6 + vec3(0.05, 0.03, 0.0), bark, smoothstep(uLogR + 1.5, uLogR + 4.0, r));
  col = mix(col, bark, innerBark);
  hgt = mix(hgt, 1.2 * (wFbm(vec3(dir * 25.0, q.z * 0.02)) - 0.5) - 0.3 * step(0.62, wNoise(vec3(dir * 60.0, q.z * 0.01))), innerBark);
  rough = mix(rough, 0.95, innerBark);

  // end grain drinks light and looks darker / rougher
  float endness = abs(dot(normalize(objNormal), uFiberObj));
  col *= 1.0 - 0.14 * endness;
  rough = mix(rough, min(1.0, rough + 0.25), endness);

  hgt += endness * 0.012 * (wNoise(q * 6.0) - 0.5) * (1.0 - smoothstep(0.05, 0.2, px));
  // bump only on the bout (and on bark), faces and chants stay flat
  woodHeight = hgt * max(endMask, innerBark);
  // lesson focus: isolate one feature (pores, rays, latewood...) and grey out the rest
  if (uFocus > 0.5 && uFocusAmt > 0.0) {
    float fm = 0.0;
    if (uFocus < 1.5) fm = clamp(max(P.x, P.z) * 1.6, 0.0, 1.0);
    else if (uFocus < 2.5) fm = clamp(rayM * 1.8, 0.0, 1.0);
    else if (uFocus < 3.5) fm = lw;
    else if (uFocus < 4.5) fm = 1.0 - lw;
    else if (uFocus < 5.5) fm = 1.0 - heart;
    else if (uFocus < 6.5) fm = heart;
    else fm = gumM;
    float grey = dot(col, vec3(0.3, 0.59, 0.11));
    vec3 outside = mix(col, vec3(grey) * 0.8 + 0.06, 0.8);
    vec3 inside = mix(col, uFocusCol, 0.5) * 1.1;
    col = mix(col, mix(outside, inside, fm), uFocusAmt);
  }
  col = mix(col, uTint, uTintAmt);
  return vec4(max(col, vec3(0.0)), rough);
}
`;
