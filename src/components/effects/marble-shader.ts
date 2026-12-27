export const MARBLE_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Shader procedurale 3D "Nero Marquina Architettonico":
// Pavimento continuo in prospettiva 3D composto da lastre quadrate di marmo nero
// con fughe incassate, bisellatura 3D (normal mapping procedurale sui bordi),
// micro-inclinazione individuale per lastra, venature in calcite interrotte
// sulle fughe e riflessi speculari reattivi allo scroll e al cursore.
export const MARBLE_FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform vec3 uAccentColor;
  uniform float uReducedMotion;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      amp *= 0.50;
    }
    return value;
  }

  float ridgedFbm(vec2 p) {
    float value = 0.0;
    float amp = 0.55;
    mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
    for (int i = 0; i < 3; i++) {
      float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
      value += amp * n * n;
      p = rot * p * 2.12 + vec2(9.4, 21.3);
      amp *= 0.48;
    }
    return value;
  }

  vec2 rotateQuarter(vec2 uv, float idx) {
    if (idx < 0.25) return uv;
    if (idx < 0.50) return vec2(1.0 - uv.y, uv.x);
    if (idx < 0.75) return vec2(1.0 - uv.x, 1.0 - uv.y);
    return vec2(uv.y, 1.0 - uv.x);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    vec2 ndc = uv * 2.0 - 1.0;
    ndc.x *= aspect;

    // Camera prospettica inclinata verso il basso: pavimento continuo a tutto schermo
    // con convergenza prospettica reale (~10x profondità dal basso verso l'alto)
    float focal = 1.62;
    float camHeight = mix(2.95, 2.50, smoothstep(0.55, 1.25, aspect));
    float basePitchDown = 0.65;

    float motionScale = uReducedMotion > 0.5 ? 0.0 : 1.0;
    vec2 mOffset = (uMouse - 0.5) * motionScale;

    float yaw = mOffset.x * 0.14;
    float pitchDown = clamp(basePitchDown - mOffset.y * 0.05, 0.60, 0.74);

    // Avanzamento continuo in profondità lungo il pavimento allo scroll
    float idleForward = motionScale * uTime * 0.045;
    float scrollForward = uScroll * 0.0024;
    vec3 ro = vec3(
      mOffset.x * 0.55,
      camHeight,
      -scrollForward - idleForward
    );

    // Base ortonormale esplicita (lookAt verso il basso e in avanti lungo -Z)
    float cp = cos(pitchDown), sp = sin(pitchDown);
    float cy = cos(yaw), sy = sin(yaw);
    vec3 forward = normalize(vec3(sy * cp, -sp, -cy * cp));
    vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, forward);
    vec3 rd = normalize(forward * focal + right * ndc.x + up * ndc.y);

    // Intersezione raggio con piano del pavimento y = 0
    float negRdY = max(-rd.y, 0.04);
    float t = ro.y / negRdY;
    vec3 hitPos = ro + rd * t;

    // Scala mattonelle adattiva per desktop e mobile
    float tileScale = mix(1.08, 0.72, smoothstep(0.55, 1.25, aspect));
    vec2 tileCoord = hitPos.xz * tileScale;
    vec2 tileId = floor(tileCoord);
    vec2 tileUv = fract(tileCoord);

    // Antialiasing analitico proporzionale alla distanza prospettica (zero moiré)
    float aaWidth = clamp(
      (t * tileScale) / (focal * max(uResolution.y, 1.0) * max(negRdY, 0.06)) * 2.0,
      0.0018,
      0.24
    );

    // Geometria 3D della mattonella: fuga incassata + bisellatura perimetrale smussata
    vec2 dEdge = min(tileUv, 1.0 - tileUv);
    float minEdge = min(dEdge.x, dEdge.y);

    float groutHalf = max(0.014, aaWidth * 1.05);
    float groutSoft = max(0.007, aaWidth * 1.45);
    float groutMask = smoothstep(groutHalf, groutHalf + groutSoft, minEdge);

    // Maschera della bisellatura su X e Z (gestisce bene anche gli spigoli ad angolo)
    float bevelSpan = max(0.030, aaWidth * 1.65);
    float bx = 1.0 - smoothstep(groutHalf, groutHalf + bevelSpan, dEdge.x);
    float bz = 1.0 - smoothstep(groutHalf, groutHalf + bevelSpan, dEdge.y);
    float bevelMask = clamp(max(bx, bz), 0.0, 1.0) * groutMask;

    float nx = (tileUv.x < 0.5 ? -1.0 : 1.0) * bx;
    float nz = (tileUv.y < 0.5 ? -1.0 : 1.0) * bz;

    // Micro-variazioni fisiche per ogni singola mattonella (posa architettonica reale)
    vec2 tileRand = hash22(tileId + vec2(11.3, 47.9));
    vec2 tileTilt = (hash22(tileId + vec2(73.1, 19.4)) - 0.5) * 0.055;
    float tileTone = 0.78 + 0.38 * hash12(tileId * 1.73 + 5.1);
    float tileRough = mix(0.84, 1.16, hash12(tileId * 3.17 + 12.7));

    // Venature Nero Marquina indipendenti per ciascuna lastra (si interrompono sulle fughe)
    vec2 localUv = rotateQuarter(tileUv, tileRand.x);
    vec2 p = localUv * 2.55 + tileRand * 19.7;

    float baseMottle = fbm(p * 1.45);
    vec3 marbleBase = mix(
      vec3(0.020, 0.022, 0.027),
      vec3(0.052, 0.056, 0.066),
      baseMottle
    );

    vec2 warp = vec2(
      fbm(p * 1.2 + vec2(3.2, 7.8)),
      fbm(p * 1.2 + vec2(14.1, 2.4))
    );

    float primaryField = sin((p.x * 1.05 - p.y * 0.85) * 2.3 + warp.x * 5.0 + warp.y * 2.3);
    float primaryRidge = 1.0 - abs(primaryField);
    float primaryMask = smoothstep(0.37, 0.72, fbm(p * 0.9 + warp * 0.78));
    float boldVein = pow(clamp(primaryRidge, 0.0, 1.0), 21.0) * primaryMask;

    float fineVein = smoothstep(0.76, 0.93, ridgedFbm(p * 2.35 + warp * 1.85)) * 0.52;
    float microVein = smoothstep(0.84, 0.97, ridgedFbm(p * 4.8 - warp * 2.1)) * 0.28;

    float detailFade = 1.0 - smoothstep(0.018, 0.14, aaWidth);
    float totalVein = clamp(boldVein * 0.95 + (fineVein * 0.62 + microVein) * detailFade, 0.0, 1.0);

    vec3 veinTint = mix(vec3(0.68, 0.71, 0.77), vec3(0.95, 0.96, 0.98), boldVein);
    vec3 albedo = mix(marbleBase * tileTone, veinTint, totalVein * 0.62);

    // Leggera ombreggiatura di contatto (AO) lungo il bordo della fuga
    float edgeAo = smoothstep(groutHalf, groutHalf + bevelSpan * 1.9, minEdge);
    albedo *= mix(0.65, 1.0, edgeAo);

    // Normale 3D fisica: piano della mattonella + micro-tilt + smusso 3D della fuga
    vec3 N = normalize(vec3(
      tileTilt.x + nx * 0.44 * groutMask,
      1.0,
      tileTilt.y + nz * 0.44 * groutMask
    ));
    vec3 V = -rd;

    // Sistema di illuminazione 3D da galleria di alta orologeria:
    // 1) Luce calda Champagne Gold in profondità (disegna il riflesso lungo il pavimento)
    float driftX = motionScale * sin(uTime * 0.22) * 1.15;
    vec3 lightKeyPos = vec3(
      mOffset.x * 4.2 + driftX + 1.1,
      4.4,
      ro.z - 10.5
    );
    vec3 L1 = normalize(lightKeyPos - hitPos);
    vec3 H1 = normalize(L1 + V);

    // 2) Luce laterale fredda Titanio (evidenzia le fughe trasversali e la tridimensionalità)
    vec3 lightRimPos = vec3(
      -5.4 - mOffset.x * 2.2,
      3.5,
      ro.z - 5.2
    );
    vec3 L2 = normalize(lightRimPos - hitPos);
    vec3 H2 = normalize(L2 + V);

    float gloss = clamp(mix(0.92, 0.48, totalVein) * tileRough, 0.35, 1.0);
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.6);

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    float specKey = pow(max(dot(N, H1), 0.0), mix(18.0, 74.0, gloss));
    float specWide = pow(max(dot(N, H1), 0.0), 8.5);
    float specRim = pow(max(dot(N, H2), 0.0), mix(14.0, 48.0, gloss));

    // Composizione luce diffusa + speculare prospettica sul marmo levigato
    vec3 floorColor = albedo * (0.76 + 0.54 * diff1 + 0.26 * diff2);

    // Riflessi lucidi Champagne Gold + Titanio spazzolato
    floorColor += vec3(0.92, 0.79, 0.54) * (specKey * 0.34 + specWide * 0.075) * (0.75 + 0.45 * fresnel);
    floorColor += vec3(0.76, 0.81, 0.89) * specRim * 0.22;

    // Riflesso Fresnel ambientale sulle lastre a medio/lungo raggio
    vec3 envColor = mix(vec3(0.055, 0.060, 0.074), vec3(0.20, 0.17, 0.12), specWide);
    floorColor += envColor * fresnel * 0.34 * groutMask;

    // Luce radente mirata sui bordi smussati delle mattonelle (fa leggere chiaramente ogni lastra)
    float bevelLight = clamp(dot(N, L1) * 0.7 + dot(N, L2) * 0.5, 0.0, 1.2);
    vec3 bevelTint = mix(vec3(0.58, 0.62, 0.70), vec3(0.88, 0.75, 0.50), 0.45 + 0.55 * specWide);
    floorColor += bevelTint * bevelMask * (0.14 + bevelLight * 0.17 + specKey * 0.70 + specRim * 0.42);

    // Riflesso cromatico reattivo dell'orologio attivo nella Hero proiettato sul pavimento 3D
    float heroFade = 1.0 - smoothstep(0.0, uResolution.y * 1.35, uScroll);
    vec2 haloCenter = aspect > 1.0 ? vec2(0.68, 0.50) : vec2(0.50, 0.56);
    vec2 dHalo = (uv - haloCenter) * vec2(aspect, 1.0);
    float accentSpot = exp(-dot(dHalo, dHalo) * 3.2) * heroFade;
    floorColor += uAccentColor * accentSpot * (0.12 + 0.10 * fresnel + 0.16 * bevelMask);

    // Fuga incassata profonda tra una mattonella e l'altra
    vec3 groutColor = vec3(0.004, 0.005, 0.006);
    floorColor = mix(groutColor, floorColor, groutMask);

    // Attenuazione atmosferica in profondità verso l'alto (mantiene le lastre leggibili ma crea abisso 3D)
    float depthFog = 1.0 - exp(-pow(t * 0.048, 1.48));
    vec3 deepObsidian = vec3(0.014, 0.016, 0.020) + vec3(0.83, 0.69, 0.42) * 0.020 * smoothstep(0.45, 1.0, uv.y);
    vec3 finalColor = mix(floorColor, deepObsidian, clamp(depthFog, 0.0, 0.86));

    // Vignettatura morbida per incorniciare i contenuti in Liquid Glass
    vec2 centerDist = uv - 0.5;
    float vignette = 1.0 - dot(centerDist, centerDist) * 0.52;
    finalColor *= clamp(vignette, 0.66, 1.0);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) {
    return [0.83, 0.69, 0.42];
  }
  const num = Number.parseInt(clean, 16);
  if (Number.isNaN(num)) {
    return [0.83, 0.69, 0.42];
  }
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}
