"use client";

import { useState, useEffect, useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Sparkles } from "@react-three/drei";
import Link from "next/link";
import * as THREE from "three";

// ============================================================================
// 1. STORY CHAPTERS & EXACT WALKABLE ROUTE GEOMETRY
// ============================================================================

interface WorldChapter {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  symbol: string;
  quote: string;
  accent: string;
  scrollAnchor: number;
  monumentTarget: THREE.Vector3;
}

const CHAR_SCALE = 2.45;
const DEG2RAD = Math.PI / 180;
const ORBIT_RADIUS = 64.0;
const CENTRAL_RADIUS = 17.5;
const SECTOR_RADIUS = 15.4;

// Includes all stone decks, avenues, meadows, and flush center ley-rune inlays
const WALKABLE_GROUND_MATERIALS = new Set([
  "Mat_Carved_Limestone",
  "Mat_Sanctuary_IvoryStone",
  "Mat_Deep_Emerald_Turf",
  "Mat_Highland_Moss",
  "Mat_Burnished_Gold",
  "Mat_Leyline_Cyan_Glow",
  "Mat_Crystal_Sapphire",
  "Mat_Lantern_Amber_Glow",
  "Mat_Celestial_Gold_Glow",
  "Mat_Lotus_Rose_Glow",
  "Mat_Shuddhi_LiquidPearl",
]);

const SECTOR_SPECS = [
  {
    code: "I",
    title: "pArI",
    subtitle: "The World of Knowledge",
    symbol: "The Crystal",
    quote: "Every great discovery begins with a question.",
    elev: 3.6,
    monumentHeight: 6.2,
    accent: "#38bdf8",
  },
  {
    code: "II",
    title: "NAYANK",
    subtitle: "The World of Safety",
    symbol: "The Shield",
    quote: "Clarity is a powerful form of protection.",
    elev: 1.2,
    monumentHeight: 5.4,
    accent: "#22d3ee",
  },
  {
    code: "III",
    title: "SAKHII",
    subtitle: "The World of Thoughtful Gifts",
    symbol: "The Gift",
    quote: "Some things are meaningful because of what they mean.",
    elev: 4.8,
    monumentHeight: 4.2,
    accent: "#fbbf24",
  },
  {
    code: "IV",
    title: "pArI Shuddhi",
    subtitle: "The World of Nourishment",
    symbol: "The Drop",
    quote: "Care is often found in the simplest promises we keep.",
    elev: 1.8,
    monumentHeight: 5.2,
    accent: "#7dd3fc",
  },
  {
    code: "V",
    title: "Sanchari",
    subtitle: "The World of Discovery",
    symbol: "The Compass",
    quote: "The world becomes larger every time we choose to explore.",
    elev: 6.2,
    monumentHeight: 5.3,
    accent: "#fcd34d",
  },
  {
    code: "VI",
    title: "Real Estate",
    subtitle: "The World of Places",
    symbol: "The Doorway",
    quote: "Sometimes, the right place opens the door to an entirely new life.",
    elev: 3.0,
    monumentHeight: 5.8,
    accent: "#34d399",
  },
  {
    code: "VII",
    title: "Srustiki Moolam",
    subtitle: "The World of Empowerment",
    symbol: "The Seed",
    quote: "Every person carries a future that deserves room to grow.",
    elev: 5.2,
    monumentHeight: 4.8,
    accent: "#f472b6",
  },
  {
    code: "VIII",
    title: "pArI CRM & POS",
    subtitle: "The World of Everyday Needs",
    symbol: "The Home",
    quote: "When the everyday works better, possibilities grow everywhere.",
    elev: 1.6,
    monumentHeight: 4.0,
    accent: "#fb923c",
  },
  {
    code: "IX",
    title: "VisionAI",
    subtitle: "The World of Vision",
    symbol: "The Eye",
    quote: "A clearer view can reveal possibilities that were always there.",
    elev: 6.8,
    monumentHeight: 9.2,
    accent: "#2dd4bf",
  },
];

function islandPoint(
  sectorIdx: number,
  outward: number,
  tangential = 0,
  up = 0.05
): THREE.Vector3 {
  const theta = (90 - sectorIdx * 40) * DEG2RAD;
  const ca = Math.cos(theta);
  const sa = Math.sin(theta);
  const cx = ORBIT_RADIUS * ca;
  const cyBlend = ORBIT_RADIUS * sa;
  const elev = SECTOR_SPECS[sectorIdx].elev;

  const xBlend = cx + outward * ca - tangential * sa;
  const yBlend = cyBlend + outward * sa + tangential * ca;
  const zBlend = elev + up;

  return new THREE.Vector3(xBlend, zBlend, -yBlend);
}

function sampleRadialBridge(sectorIdx: number, t: number): THREE.Vector3 {
  const theta = (90 - sectorIdx * 40) * DEG2RAD;
  const ux = Math.cos(theta);
  const uyBlend = Math.sin(theta);
  const elev = SECTOR_SPECS[sectorIdx].elev;

  const start = new THREE.Vector3(
    ux * (CENTRAL_RADIUS - 1.3),
    0.05,
    -uyBlend * (CENTRAL_RADIUS - 1.3)
  );
  const end = new THREE.Vector3(
    ux * (ORBIT_RADIUS - (SECTOR_RADIUS - 0.9)),
    elev + 0.04,
    -uyBlend * (ORBIT_RADIUS - (SECTOR_RADIUS - 0.9))
  );

  const p = new THREE.Vector3().lerpVectors(start, end, t);
  p.y += 2.2 * 4.0 * t * (1.0 - t);
  return p;
}

function sampleOuterBridge(sectorIdx: number, t: number): THREE.Vector3 {
  const nextIdx = (sectorIdx + 1) % 9;
  const thetaA = (90 - sectorIdx * 40) * DEG2RAD;
  const thetaB = (90 - nextIdx * 40) * DEG2RAD;

  const aDep = thetaA - 110 * DEG2RAD;
  const aArr = thetaB + 110 * DEG2RAD;

  const ax = ORBIT_RADIUS * Math.cos(thetaA) + (SECTOR_RADIUS - 0.9) * Math.cos(aDep);
  const ay = ORBIT_RADIUS * Math.sin(thetaA) + (SECTOR_RADIUS - 0.9) * Math.sin(aDep);
  const az = SECTOR_SPECS[sectorIdx].elev + 0.03;

  const bx = ORBIT_RADIUS * Math.cos(thetaB) + (SECTOR_RADIUS - 0.9) * Math.cos(aArr);
  const by = ORBIT_RADIUS * Math.sin(thetaB) + (SECTOR_RADIUS - 0.9) * Math.sin(aArr);
  const bz = SECTOR_SPECS[nextIdx].elev + 0.03;

  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const perpX = dy / len;
  const perpY = -dx / len;

  const bow = 2.6 * 4.0 * t * (1.0 - t);
  const archLift = 1.5 * 4.0 * t * (1.0 - t);

  const xBlend = THREE.MathUtils.lerp(ax, bx, t) + perpX * bow;
  const yBlend = THREE.MathUtils.lerp(ay, by, t) + perpY * bow;
  const zBlend = THREE.MathUtils.lerp(az, bz, t) + archLift;

  return new THREE.Vector3(xBlend, zBlend, -yBlend);
}

function sampleIslandPilgrimWalk(
  sectorIdx: number,
  side: 1 | -1,
  s: number
): THREE.Vector3 {
  const ang = side * 110 * DEG2RAD;
  const eo = 14.5 * Math.cos(ang);
  const et = 14.5 * Math.sin(ang);
  const o = eo * s - 1.15 * Math.sin(Math.PI * s);
  const ta = et * s;
  return islandPoint(sectorIdx, o, ta, 0.05);
}

interface JourneyRoute {
  points: THREE.Vector3[];
  cumLengths: number[];
  totalLength: number;
  chapters: WorldChapter[];
}

function buildUniverseJourneyRoute(): JourneyRoute {
  const raw: THREE.Vector3[] = [];
  const vistaPointIndices: number[] = [];

  const pushPt = (pt: THREE.Vector3) => {
    if (raw.length === 0 || raw[raw.length - 1].distanceToSquared(pt) > 0.002) {
      raw.push(pt);
    }
  };

  // PROLOGUE: Start on Sanctuary North Promenade (outside the r=9.75m rim & water moat)
  vistaPointIndices.push(0);
  for (let i = 0; i <= 10; i++) {
    const z = THREE.MathUtils.lerp(-10.4, -16.2, i / 10);
    pushPt(new THREE.Vector3(0, 0.16, z));
  }

  // Bridge_Radial_01 -> Island 1 (01_Knowledge_pArI)
  for (let i = 1; i <= 28; i++) {
    pushPt(sampleRadialBridge(0, i / 28));
  }

  // Island 1 Main Radial Avenue -> Forecourt Vista (-5.85m, cleanly in front of the -4.98m raised terrace!)
  for (let i = 1; i <= 14; i++) {
    const out = THREE.MathUtils.lerp(-14.5, -5.85, i / 14);
    pushPt(islandPoint(0, out, 0, 0.05));
  }
  vistaPointIndices.push(raw.length - 1);

  // Smooth forecourt arc around the r=8.88m raised stage onto Island 1 Departure Pilgrim Path
  pushPt(islandPoint(0, -5.55, -2.8, 0.05));
  pushPt(islandPoint(0, -4.85, -5.6, 0.05));
  for (let i = 0; i <= 10; i++) {
    const s = THREE.MathUtils.lerp(0.58, 1.0, i / 10);
    pushPt(sampleIslandPilgrimWalk(0, -1, s));
  }

  // Outer Ring Loop through Islands 2..9
  for (let idx = 0; idx < 8; idx++) {
    for (let b = 1; b <= 28; b++) {
      pushPt(sampleOuterBridge(idx, b / 28));
    }

    const nextIdx = idx + 1;
    // Walk inward along Arrival Pilgrim Path down to s=0.58 (outside the raised stage wall)
    for (let sStep = 9; sStep >= 0; sStep--) {
      const s = THREE.MathUtils.lerp(0.58, 1.0, sStep / 10);
      pushPt(sampleIslandPilgrimWalk(nextIdx, 1, s));
    }

    // Smooth forecourt promenade to Main Radial Avenue Vista (-5.85m)
    pushPt(islandPoint(nextIdx, -4.85, 5.6, 0.05));
    pushPt(islandPoint(nextIdx, -5.55, 2.8, 0.05));
    pushPt(islandPoint(nextIdx, -5.85, 0.0, 0.05));
    vistaPointIndices.push(raw.length - 1);

    if (nextIdx < 8) {
      pushPt(islandPoint(nextIdx, -5.55, -2.8, 0.05));
      pushPt(islandPoint(nextIdx, -4.85, -5.6, 0.05));
      for (let sStep = 0; sStep <= 10; sStep++) {
        const s = THREE.MathUtils.lerp(0.58, 1.0, sStep / 10);
        pushPt(sampleIslandPilgrimWalk(nextIdx, -1, s));
      }
    } else {
      // Island 9 (VisionAI): Walk down Main Radial Avenue to Bridge_Radial_09
      for (let rStep = 1; rStep <= 14; rStep++) {
        const out = THREE.MathUtils.lerp(-5.85, -14.5, rStep / 14);
        pushPt(islandPoint(8, out, 0.0, 0.05));
      }
    }
  }

  // EPILOGUE: Cross Bridge_Radial_09 back to Sanctuary Promenade (outside moat & torus rim)
  for (let b = 27; b >= 0; b--) {
    pushPt(sampleRadialBridge(8, b / 28));
  }
  const theta9 = (90 - 8 * 40) * DEG2RAD;
  for (let i = 1; i <= 10; i++) {
    const r = THREE.MathUtils.lerp(16.2, 10.4, i / 10);
    pushPt(new THREE.Vector3(r * Math.cos(theta9), 0.16, -r * Math.sin(theta9)));
  }
  vistaPointIndices.push(raw.length - 1);

  const curve = new THREE.CatmullRomCurve3(raw, false, "centripetal", 0.25);
  const points = curve.getPoints(1600);
  const cumLengths: number[] = [0];
  let totalLength = 0;
  for (let i = 1; i < points.length; i++) {
    totalLength += points[i].distanceTo(points[i - 1]);
    cumLengths.push(totalLength);
  }

  const findNearestProgress = (target: THREE.Vector3, minFrac = 0, maxFrac = 1) => {
    let bestIdx = 0;
    let bestD = Infinity;
    const iStart = Math.floor(minFrac * (points.length - 1));
    const iEnd = Math.ceil(maxFrac * (points.length - 1));
    for (let i = iStart; i <= iEnd; i++) {
      const d = points[i].distanceToSquared(target);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    return cumLengths[bestIdx] / totalLength;
  };

  const chapters: WorldChapter[] = [
    {
      id: 0,
      code: "PROLOGUE",
      title: "The Sanctuary Atlas",
      subtitle: "The World Beyond the Stars",
      symbol: "The Open Atlas",
      quote: "Every world begins with a need. Every need carries a possibility.",
      accent: "#34d399",
      scrollAnchor: 0,
      monumentTarget: new THREE.Vector3(0, 4.2, -2.9),
    },
    ...SECTOR_SPECS.map((spec, idx) => {
      const monumentPos = islandPoint(idx, 0.95, 0, spec.monumentHeight * 0.62);
      const rawVista = raw[vistaPointIndices[idx + 1]];
      const minF = idx === 0 ? 0.01 : 0.04 + (idx - 0.5) * 0.08;
      const maxF = idx === 8 ? 0.98 : 0.22 + idx * 0.11;
      return {
        id: idx + 1,
        code: `WORLD ${spec.code}`,
        title: spec.title,
        subtitle: spec.subtitle,
        symbol: spec.symbol,
        quote: spec.quote,
        accent: spec.accent,
        scrollAnchor: findNearestProgress(rawVista, minF, Math.min(0.99, maxF)),
        monumentTarget: monumentPos,
      };
    }),
    {
      id: 10,
      code: "EPILOGUE",
      title: "SRUSTIQ",
      subtitle: "One Universe • Infinite Possibilities",
      symbol: "The Tenth Light",
      quote: "The Atlas was never finished. The journey continues.",
      accent: "#818cf8",
      scrollAnchor: 1,
      monumentTarget: new THREE.Vector3(0, 6.2, -2.9),
    },
  ];

  return { points, cumLengths, totalLength, chapters };
}

function sampleRouteAt(
  route: JourneyRoute,
  u: number,
  outPos: THREE.Vector3,
  outTangent: THREE.Vector3
) {
  const clamped = THREE.MathUtils.clamp(u, 0, 1);
  const targetLen = clamped * route.totalLength;
  const arr = route.cumLengths;

  let lo = 0;
  let hi = arr.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] <= targetLen) lo = mid;
    else hi = mid;
  }

  const segLen = arr[hi] - arr[lo] || 1e-5;
  const alpha = THREE.MathUtils.clamp((targetLen - arr[lo]) / segLen, 0, 1);
  outPos.lerpVectors(route.points[lo], route.points[hi], alpha);

  const iPrev = Math.max(0, lo - 2);
  const iNext = Math.min(route.points.length - 1, hi + 2);
  outTangent.subVectors(route.points[iNext], route.points[iPrev]);
  outTangent.y = 0;
  if (outTangent.lengthSq() < 1e-6) outTangent.set(0, 0, -1);
  else outTangent.normalize();
}

// ============================================================================
// 2. SRUSTIQ EMERALD-STARLIGHT COSMOS SKY SHADER
// ============================================================================

function EmeraldCosmosSky() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += delta;
  });

  return (
    <mesh scale={[440, 440, 440]} renderOrder={-10}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          varying vec3 vDir;

          float hash(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }

          float noise(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                  mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
              mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                  mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
              f.z
            );
          }

          float fbm(vec3 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p = p * 2.03 + vec3(0.11, -0.08, 0.15);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 d = normalize(vDir);
            float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);

            vec3 colAbyss   = vec3(0.020, 0.052, 0.095);
            vec3 colLower   = vec3(0.045, 0.145, 0.195);
            vec3 colHorizon = vec3(0.075, 0.275, 0.285);
            vec3 colMid     = vec3(0.042, 0.135, 0.220);
            vec3 colZenith  = vec3(0.020, 0.032, 0.078);

            vec3 sky = mix(colAbyss, colLower, smoothstep(0.22, 0.45, h));
            sky = mix(sky, colHorizon, smoothstep(0.44, 0.53, h));
            sky = mix(sky, colMid, smoothstep(0.53, 0.72, h));
            sky = mix(sky, colZenith, smoothstep(0.70, 0.96, h));

            vec3 uvA = d * vec3(2.8, 4.2, 2.8) + vec3(uTime * 0.014, -uTime * 0.006, uTime * 0.010);
            float n1 = fbm(uvA);
            float n2 = fbm(uvA * 1.7 - vec3(0.0, uTime * 0.015, 0.0));
            float skyBand = smoothstep(0.46, 0.62, h) * smoothstep(0.92, 0.64, h);

            vec3 emeraldAurora = vec3(0.09, 0.68, 0.52) * smoothstep(0.48, 0.80, n1);
            vec3 indigoNebula  = vec3(0.32, 0.36, 0.78) * smoothstep(0.52, 0.84, n2);
            sky += (emeraldAurora * 0.34 + indigoNebula * 0.18) * skyBand;

            float horizonGlow = exp(-abs(d.y - 0.03) * 8.5);
            sky += vec3(0.14, 0.48, 0.46) * horizonGlow * (0.26 + 0.18 * n1);

            float starsFine = pow(hash(floor(d * 340.0)), 28.0);
            float starsBright = pow(hash(floor(d * 155.0 + 19.3)), 34.0);
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + starsFine * 50.0);
            float starVis = smoothstep(0.47, 0.74, h);

            sky += vec3(0.85, 0.96, 1.0) * starsFine * twinkle * starVis * 1.3;
            sky += vec3(1.0, 0.91, 0.68) * starsBright * starVis * 1.8;

            gl_FragColor = vec4(sky, 1.0);
          }
        `}
      />
    </mesh>
  );
}

// ============================================================================
// 3. SRUSTIQ ENVIRONMENT COMPONENT
// ============================================================================

function SrustIQEnvironment({
  onWalkablesReady,
}: {
  onWalkablesReady: (meshes: THREE.Object3D[]) => void;
}) {
  const { scene } = useGLTF("/models/srustiq-world.glb", true, true);

  useEffect(() => {
    const walkables: THREE.Object3D[] = [];

    scene.traverse((obj) => {
      if (
        obj.name.includes("SkyDome") ||
        obj.name.includes("CascadeEmitter") ||
        obj.name.includes("FX_Cascade_Droplet")
      ) {
        obj.visible = false;
        return;
      }

      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.receiveShadow = true;

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const hasWalkableGroundMat = mats.some(
          (m) => m && WALKABLE_GROUND_MATERIALS.has(m.name)
        );
        if (
          hasWalkableGroundMat &&
          !mesh.name.includes("SatelliteIslets") &&
          !mesh.name.includes("Waterfall") &&
          !mesh.name.includes("DriftingVapor") &&
          !mesh.name.includes("Cosmic_Star")
        ) {
          walkables.push(mesh);
        }

        mats.forEach((m) => {
          if (!m) return;
          const std = m as THREE.MeshPhysicalMaterial;
          if (m.name === "Mat_Shuddhi_LiquidPearl") {
            std.color = new THREE.Color("#d9f4ff");
            std.emissive = new THREE.Color("#38bdf8");
            std.emissiveIntensity = 0.45;
            std.roughness = 0.12;
          }
          if (typeof std.transmission === "number" && std.transmission > 0) {
            std.transmission = 0;
            std.transparent = true;
            std.opacity = Math.min(std.opacity || 0.86, 0.86);
          }
        });
      }
    });

    onWalkablesReady(walkables);
  }, [scene, onWalkablesReady]);

  return <primitive object={scene} position={[0, 0, 0]} scale={[1, 1, 1]} />;
}

// ============================================================================
// 4. PROCEDURAL TRAVELLER + 3-POINT FOOTPRINT RAYCAST + SOLE IK LOCK
// ============================================================================

interface BoneRigEntry {
  bone: THREE.Bone;
  restQuat: THREE.Quaternion;
  parentModelQuat: THREE.Quaternion;
  parentModelInv: THREE.Quaternion;
}

interface SoleJointSample {
  bone: THREE.Bone;
  restLocalY: number; // Exact boot-sole thickness beneath this joint in charScene space
}

const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_Z = new THREE.Vector3(0, 0, 1);

function computePureModelRestQuat(
  obj: THREE.Object3D | null,
  modelRoot: THREE.Object3D
): THREE.Quaternion {
  const chain: THREE.Quaternion[] = [];
  let cur = obj;
  while (cur && cur !== modelRoot) {
    const rq = (cur.userData.__restQuat as THREE.Quaternion) ?? cur.quaternion;
    chain.push(rq);
    cur = cur.parent;
  }
  const out = new THREE.Quaternion();
  for (let i = chain.length - 1; i >= 0; i--) {
    out.multiply(chain[i]);
  }
  return out;
}

function AnimatedTravellerAndCamera({
  targetScroll,
  route,
  walkables,
  onChapterChange,
}: {
  targetScroll: React.MutableRefObject<number>;
  route: JourneyRoute;
  walkables: THREE.Object3D[];
  onChapterChange: (chapterId: number) => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const charOffsetRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const { scene: charScene } = useGLTF("/models/man_travel.glb", true, true);

  const rigRef = useRef<Record<string, BoneRigEntry>>({});
  const soleJointsRef = useRef<SoleJointSample[]>([]);
  const skeletonsRef = useRef<THREE.Skeleton[]>([]);
  const hipsRestPosRef = useRef<THREE.Vector3 | null>(null);

  const smoothScrollRef = useRef(0);
  const walkPhaseRef = useRef(0);
  const walkBlendRef = useRef(0);
  const currentYawRef = useRef(Math.PI);
  const groundYRef = useRef(0.16);
  const soleLiftRef = useRef(0.02);
  const activeChapterRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const rayOrigin = useMemo(() => new THREE.Vector3(), []);
  const rayDown = useMemo(() => new THREE.Vector3(0, -1, 0), []);
  const worldNormalMat = useMemo(() => new THREE.Matrix3(), []);
  const tmpWorldNormal = useMemo(() => new THREE.Vector3(), []);
  const tmpJointPos = useMemo(() => new THREE.Vector3(), []);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpPrevPos = useMemo(() => new THREE.Vector3(0, 0.16, -10.4), []);
  const tmpTangent = useMemo(() => new THREE.Vector3(), []);
  const tmpMoveVec = useMemo(() => new THREE.Vector3(), []);
  const tmpCamGoal = useMemo(() => new THREE.Vector3(), []);
  const tmpLookGoal = useMemo(() => new THREE.Vector3(), []);
  const smoothLookAt = useMemo(() => new THREE.Vector3(0, 2.8, -18), []);
  const qA = useMemo(() => new THREE.Quaternion(), []);
  const qB = useMemo(() => new THREE.Quaternion(), []);
  const qC = useMemo(() => new THREE.Quaternion(), []);
  const qCombined = useMemo(() => new THREE.Quaternion(), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    const skeletons: THREE.Skeleton[] = [];
    const allBones = new Set<THREE.Bone>();

    // Restore unmodified T-pose first so rest measurements are 100% exact
    charScene.traverse((obj) => {
      if (!obj.userData.__restQuat) {
        obj.userData.__restQuat = obj.quaternion.clone();
      } else {
        obj.quaternion.copy(obj.userData.__restQuat);
      }

      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
      }

      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
        const skel = (obj as THREE.SkinnedMesh).skeleton;
        if (skel && !skeletons.includes(skel)) {
          skeletons.push(skel);
          skel.bones.forEach((b) => allBones.add(b));
        }
      }

      if ((obj as THREE.Bone).isBone) {
        allBones.add(obj as THREE.Bone);
      }
    });

    const map: Record<string, BoneRigEntry> = {};
    allBones.forEach((bone) => {
      bone.matrixAutoUpdate = true;
      const cleanName = bone.name.replace(/^.*mixamorig[:_]?/i, "");

      if (cleanName === "Hips") {
        if (!bone.userData.__restPos) {
          bone.userData.__restPos = bone.position.clone();
        } else {
          bone.position.copy(bone.userData.__restPos);
        }
        hipsRestPosRef.current = (bone.userData.__restPos as THREE.Vector3).clone();
      }

      const parentModelQuat = computePureModelRestQuat(bone.parent, charScene);
      map[cleanName] = {
        bone,
        restQuat: (bone.userData.__restQuat as THREE.Quaternion).clone(),
        parentModelQuat,
        parentModelInv: parentModelQuat.clone().invert(),
      };
    });

    // Measure exact rest-pose boot-sole thickness beneath all 6 ankle & toe bones
    charScene.updateMatrixWorld(true);
    const soleBoneNames = [
      "LeftFoot",
      "LeftToeBase",
      "LeftToe_End",
      "RightFoot",
      "RightToeBase",
      "RightToe_End",
    ];
    const soleSamples: SoleJointSample[] = [];
    for (const sName of soleBoneNames) {
      const entry = map[sName];
      if (entry) {
        const v = new THREE.Vector3();
        entry.bone.getWorldPosition(v);
        charScene.worldToLocal(v);
        soleSamples.push({
          bone: entry.bone,
          restLocalY: Math.max(0.005, v.y),
        });
      }
    }

    rigRef.current = map;
    soleJointsRef.current = soleSamples;
    skeletonsRef.current = skeletons;

    // Relax fingers from flat T-pose paddles into natural hands
    const fingerNames = ["Index", "Middle", "Ring", "Pinky"];
    const curlAngles = [0.28, 0.38, 0.32];
    for (const side of ["Left", "Right"] as const) {
      const sign = side === "Left" ? -1 : 1;
      for (const fName of fingerNames) {
        for (let seg = 1; seg <= 3; seg++) {
          const entry = map[`${side}Hand${fName}${seg}`];
          if (entry) {
            const qCurl = new THREE.Quaternion().setFromAxisAngle(
              AXIS_X,
              sign * curlAngles[seg - 1]
            );
            entry.bone.quaternion
              .copy(entry.parentModelInv)
              .multiply(qCurl)
              .multiply(entry.parentModelQuat)
              .multiply(entry.restQuat);
          }
        }
      }
      const thumbEntry = map[`${side}HandThumb2`];
      if (thumbEntry) {
        const qThumb = new THREE.Quaternion().setFromAxisAngle(AXIS_Y, sign * 0.25);
        thumbEntry.bone.quaternion
          .copy(thumbEntry.parentModelInv)
          .multiply(qThumb)
          .multiply(thumbEntry.parentModelQuat)
          .multiply(thumbEntry.restQuat);
      }
    }
  }, [charScene]);

  const poseBone = (name: string, modelDelta: THREE.Quaternion) => {
    const entry = rigRef.current[name];
    if (!entry) return;
    entry.bone.quaternion
      .copy(entry.parentModelInv)
      .multiply(modelDelta)
      .multiply(entry.parentModelQuat)
      .multiply(entry.restQuat);
  };

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const tClock = state.clock.elapsedTime;

    // 1. Smoothly damp scroll progress
    const prevScroll = smoothScrollRef.current;
    smoothScrollRef.current = THREE.MathUtils.damp(
      prevScroll,
      targetScroll.current,
      3.5,
      dt
    );
    const curScroll = smoothScrollRef.current;

    // 2. Sample route position & travel direction
    sampleRouteAt(route, curScroll, tmpPos, tmpTangent);

    tmpMoveVec.set(tmpPos.x - tmpPrevPos.x, 0, tmpPos.z - tmpPrevPos.z);
    const stepDist = tmpMoveVec.length();
    tmpPrevPos.copy(tmpPos);

    const scrollDir = curScroll >= prevScroll - 1e-6 ? 1 : -1;
    const desiredYaw =
      stepDist > 0.0012
        ? Math.atan2(tmpMoveVec.x, tmpMoveVec.z)
        : Math.atan2(tmpTangent.x * scrollDir, tmpTangent.z * scrollDir);

    let yawDiff = desiredYaw - currentYawRef.current;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    currentYawRef.current += yawDiff * Math.min(1, dt * 8.5);

    const fwdX = Math.sin(currentYawRef.current);
    const fwdZ = Math.cos(currentYawRef.current);

    // 3. 3-POINT FOOTPRINT RAYCAST (Center, Front Toe +0.32m, Back Heel -0.32m)
    //    Origin at +0.48m (below +0.85m handrails & +3.2m trees) -> zero tree climbing AND zero ramp sinking!
    let highestFootGroundY = -Infinity;
    if (walkables.length > 0) {
      const probeOffsets = [0, 0.32, -0.32];
      for (const off of probeOffsets) {
        rayOrigin.set(
          tmpPos.x + fwdX * off,
          tmpPos.y + 0.48,
          tmpPos.z + fwdZ * off
        );
        raycaster.set(rayOrigin, rayDown);
        raycaster.far = 0.96;
        const hits = raycaster.intersectObjects(walkables, false);

        for (const hit of hits) {
          if (Math.abs(hit.point.y - tmpPos.y) <= 0.42) {
            if (hit.face) {
              worldNormalMat.getNormalMatrix(hit.object.matrixWorld);
              tmpWorldNormal
                .copy(hit.face.normal)
                .applyMatrix3(worldNormalMat)
                .normalize();
              if (tmpWorldNormal.y < 0.78) continue;
            }
            if (hit.point.y > highestFootGroundY) {
              highestFootGroundY = hit.point.y;
            }
            break;
          }
        }
      }
    }

    const targetGroundY =
      highestFootGroundY > -Infinity ? highestFootGroundY : tmpPos.y;
    // Fast vertical tracking (45) so uphill arched bridges have zero lag
    groundYRef.current = THREE.MathUtils.damp(groundYRef.current, targetGroundY, 45, dt);

    if (rootRef.current) {
      rootRef.current.position.set(tmpPos.x, groundYRef.current, tmpPos.z);
      rootRef.current.rotation.y = currentYawRef.current;
    }

    // 4. Walk-cycle blend & stride phase
    const worldSpeed = stepDist / Math.max(dt, 1e-4);
    const targetWalkBlend = THREE.MathUtils.smoothstep(worldSpeed, 0.06, 1.5);
    walkBlendRef.current = THREE.MathUtils.damp(
      walkBlendRef.current,
      targetWalkBlend,
      7.0,
      dt
    );
    const wb = walkBlendRef.current;
    const ib = 1.0 - wb;

    walkPhaseRef.current += stepDist * 2.35;
    const phase = walkPhaseRef.current;

    // 5. Nearest Chapter / Hero Monument detection
    let nearestChap = route.chapters[0];
    let minAnchorDist = Infinity;
    for (const ch of route.chapters) {
      const d = Math.abs(curScroll - ch.scrollAnchor);
      if (d < minAnchorDist) {
        minAnchorDist = d;
        nearestChap = ch;
      }
    }
    if (nearestChap.id !== activeChapterRef.current) {
      activeChapterRef.current = nearestChap.id;
      onChapterChange(nearestChap.id);
    }

    const vistaProximity = THREE.MathUtils.smoothstep(
      1.0 - Math.min(1, minAnchorDist / 0.038),
      0,
      1
    );

    // 6. FULL-BODY SKELETAL ANIMATION
    const sinP = Math.sin(phase);
    const cosP = Math.cos(phase);
    const breathe = Math.sin(tClock * 1.9);
    const slowSway = Math.sin(tClock * 0.95);
    const wonderWave = 0.5 + 0.5 * Math.sin(tClock * 0.75 - 0.6);

    const hipsEntry = rigRef.current["Hips"];
    if (hipsEntry && hipsRestPosRef.current) {
      const walkBob = Math.abs(cosP) * 0.022 * wb;
      const idleBob = breathe * 0.004 * ib;
      const lateralSway = sinP * 0.015 * wb + slowSway * 0.011 * ib;

      hipsEntry.bone.position.set(
        hipsRestPosRef.current.x,
        hipsRestPosRef.current.y + walkBob + idleBob,
        hipsRestPosRef.current.z + lateralSway
      );

      qA.setFromAxisAngle(AXIS_Y, -sinP * 0.08 * wb + slowSway * 0.04 * ib);
      qB.setFromAxisAngle(AXIS_X, cosP * 0.03 * wb + slowSway * 0.02 * ib);
      poseBone("Hips", qCombined.multiplyQuaternions(qA, qB));
    }

    qA.setFromAxisAngle(AXIS_Z, -0.07 * wb - breathe * 0.016 * ib);
    qB.setFromAxisAngle(AXIS_Y, sinP * 0.055 * wb - slowSway * 0.03 * ib);
    poseBone("Spine", qCombined.multiplyQuaternions(qA, qB));

    qA.setFromAxisAngle(AXIS_Z, -0.045 * wb + breathe * 0.024 * ib);
    qB.setFromAxisAngle(AXIS_Y, sinP * 0.07 * wb - slowSway * 0.035 * ib);
    poseBone("Spine2", qCombined.multiplyQuaternions(qA, qB));

    const gazePitch = (vistaProximity * 0.16 + 0.04 * breathe) * (1 - wb * 0.4);
    const headScanYaw = Math.sin(tClock * 0.65) * 0.14 * ib - sinP * 0.035 * wb;
    qA.setFromAxisAngle(AXIS_Z, gazePitch * 0.55);
    qB.setFromAxisAngle(AXIS_Y, headScanYaw * 0.55);
    qCombined.multiplyQuaternions(qA, qB);
    poseBone("Neck", qCombined);
    poseBone("Head", qCombined);

    const shoulderDrop = 0.11 - breathe * 0.018 * ib;
    qA.setFromAxisAngle(AXIS_X, -shoulderDrop);
    poseBone("LeftShoulder", qA);
    qA.setFromAxisAngle(AXIS_X, shoulderDrop);
    poseBone("RightShoulder", qA);

    const armDownAngle = 1.16;
    const leftArmSwing =
      -sinP * 0.52 * wb + Math.sin(tClock * 1.15) * 0.055 * ib;
    const rightArmSwing =
      sinP * 0.52 * wb +
      (-Math.sin(tClock * 1.15) * 0.05 + wonderWave * vistaProximity * 0.22) * ib;

    qA.setFromAxisAngle(AXIS_Z, leftArmSwing);
    qB.setFromAxisAngle(AXIS_X, -armDownAngle - breathe * 0.02 * ib);
    poseBone("LeftArm", qCombined.multiplyQuaternions(qA, qB));

    qA.setFromAxisAngle(AXIS_Z, rightArmSwing);
    qB.setFromAxisAngle(AXIS_X, armDownAngle + breathe * 0.02 * ib);
    poseBone("RightArm", qCombined.multiplyQuaternions(qA, qB));

    const leftElbow =
      (0.32 + Math.max(0, leftArmSwing) * 0.55) * wb +
      (0.30 + 0.05 * Math.sin(tClock * 1.3)) * ib;
    const rightElbow =
      (0.32 + Math.max(0, rightArmSwing) * 0.55) * wb +
      (0.34 + wonderWave * vistaProximity * 0.38) * ib;

    qA.setFromAxisAngle(AXIS_Y, -leftElbow);
    qB.setFromAxisAngle(AXIS_X, -0.14);
    poseBone("LeftForeArm", qCombined.multiplyQuaternions(qA, qB));

    qA.setFromAxisAngle(AXIS_Y, rightElbow);
    qB.setFromAxisAngle(AXIS_X, 0.14);
    poseBone("RightForeArm", qCombined.multiplyQuaternions(qA, qB));

    qC.setFromAxisAngle(AXIS_Z, 0.08 * Math.sin(phase - 0.4) * wb);
    poseBone("LeftHand", qC);
    qC.setFromAxisAngle(AXIS_Z, -0.08 * Math.sin(phase - 0.4) * wb);
    poseBone("RightHand", qC);

    const leftHip = sinP * 0.58 * wb + 0.025 * slowSway * ib;
    const rightHip = -sinP * 0.58 * wb - 0.025 * slowSway * ib;

    const leftKnee =
      -(Math.max(0, cosP) * 0.80 + 0.08) * wb -
      (0.04 + Math.max(0, slowSway) * 0.04) * ib;
    const rightKnee =
      -(Math.max(0, -cosP) * 0.80 + 0.08) * wb -
      (0.04 + Math.max(0, -slowSway) * 0.04) * ib;

    qA.setFromAxisAngle(AXIS_Z, leftHip);
    poseBone("LeftUpLeg", qA);
    qA.setFromAxisAngle(AXIS_Z, leftKnee);
    poseBone("LeftLeg", qA);

    qA.setFromAxisAngle(AXIS_Z, rightHip);
    poseBone("RightUpLeg", qA);
    qA.setFromAxisAngle(AXIS_Z, rightKnee);
    poseBone("RightLeg", qA);

    const leftAnkle = (sinP * 0.16 - Math.max(0, cosP) * 0.12) * wb;
    const rightAnkle = (-sinP * 0.16 - Math.max(0, -cosP) * 0.12) * wb;
    qA.setFromAxisAngle(AXIS_Z, leftAnkle);
    poseBone("LeftFoot", qA);
    qA.setFromAxisAngle(AXIS_Z, rightAnkle);
    poseBone("RightFoot", qA);

    // Sync bone matrices & compute EXACT lowest boot-sole clearance!
    charScene.updateMatrixWorld(true);
    if (soleJointsRef.current.length > 0 && charOffsetRef.current) {
      let minSoleLocalY = Infinity;
      for (const sample of soleJointsRef.current) {
        sample.bone.getWorldPosition(tmpJointPos);
        charScene.worldToLocal(tmpJointPos);
        const soleY = tmpJointPos.y - sample.restLocalY;
        if (soleY < minSoleLocalY) {
          minSoleLocalY = soleY;
        }
      }
      const desiredSoleLift = THREE.MathUtils.clamp(
        -minSoleLocalY * CHAR_SCALE + 0.02,
        -0.04,
        0.28
      );
      soleLiftRef.current = THREE.MathUtils.damp(
        soleLiftRef.current,
        desiredSoleLift,
        30,
        dt
      );
      charOffsetRef.current.position.y = soleLiftRef.current;
      charOffsetRef.current.updateMatrixWorld(true);
    }

    for (const skel of skeletonsRef.current) {
      skel.update();
    }

    // 7. CINEMATIC THIRD-PERSON FOLLOW + MONUMENT CAMERA
    const rightX = fwdZ;
    const rightZ = -fwdX;

    const followDist = THREE.MathUtils.lerp(8.6, 10.6, vistaProximity);
    const followHeight = THREE.MathUtils.lerp(3.7, 4.6, vistaProximity);
    const shoulderOffset = THREE.MathUtils.lerp(1.9, 2.8, vistaProximity);

    tmpCamGoal.set(
      tmpPos.x - fwdX * followDist + rightX * (shoulderOffset + pointerRef.current.x * 1.5),
      groundYRef.current + followHeight - pointerRef.current.y * 0.85,
      tmpPos.z - fwdZ * followDist + rightZ * (shoulderOffset + pointerRef.current.x * 1.5)
    );

    if (vistaProximity > 0.01) {
      const awayX = tmpPos.x - nearestChap.monumentTarget.x;
      const awayZ = tmpPos.z - nearestChap.monumentTarget.z;
      const awayLen = Math.hypot(awayX, awayZ) || 1;
      const nx = awayX / awayLen;
      const nz = awayZ / awayLen;

      const vistaCam = new THREE.Vector3(
        tmpPos.x + nx * 9.6 - nz * 2.8 + pointerRef.current.x * 1.6,
        groundYRef.current + 4.4 - pointerRef.current.y * 0.8,
        tmpPos.z + nz * 9.6 + nx * 2.8
      );
      tmpCamGoal.lerp(vistaCam, vistaProximity * 0.72);
    }

    tmpLookGoal.set(
      tmpPos.x + fwdX * 5.5,
      groundYRef.current + 2.15,
      tmpPos.z + fwdZ * 5.5
    );
    if (vistaProximity > 0.01) {
      const heroFocus = new THREE.Vector3().lerpVectors(
        new THREE.Vector3(tmpPos.x, groundYRef.current + 2.1, tmpPos.z),
        nearestChap.monumentTarget,
        0.62
      );
      tmpLookGoal.lerp(heroFocus, vistaProximity * 0.85);
    }

    camera.position.lerp(tmpCamGoal, 1 - Math.exp(-3.6 * dt));
    smoothLookAt.lerp(tmpLookGoal, 1 - Math.exp(-4.8 * dt));
    camera.lookAt(smoothLookAt);
  });

  return (
    <group ref={rootRef} position={[0, 0.16, -10.4]}>
      <group
        ref={charOffsetRef}
        scale={[CHAR_SCALE, CHAR_SCALE, CHAR_SCALE]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <primitive object={charScene} />
      </group>
      <pointLight position={[0, 2.8, 0.6]} intensity={2.2} distance={12} color="#a7f3d0" />
    </group>
  );
}

useGLTF.preload("/models/srustiq-world.glb", true, true);
useGLTF.preload("/models/man_travel.glb", true, true);

// ============================================================================
// 5. MAIN PAGE COMPONENT
// ============================================================================

export default function UniverseExplorerPage() {
  const route = useMemo(() => buildUniverseJourneyRoute(), []);
  const targetScrollRef = useRef(0);
  const [uiProgress, setUiProgress] = useState(0);
  const [activeChapterId, setActiveChapterId] = useState(0);
  const [walkables, setWalkables] = useState<THREE.Object3D[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      const p = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      targetScrollRef.current = p;
      setUiProgress(p);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToChapter = (anchor: number) => {
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight || 1;
    window.scrollTo({
      top: anchor * maxScroll,
      behavior: "smooth",
    });
  };

  const activeChapter =
    route.chapters.find((c) => c.id === activeChapterId) ?? route.chapters[0];

  return (
    <div className="relative w-full h-[1800vh] bg-[#050814] text-slate-100 selection:bg-emerald-400/30">
      {/* Floating Progress Pill tucked cleanly under your SrustIQ Navbar */}
      <div className="fixed top-20 right-6 md:right-10 z-40 flex items-center gap-3 pointer-events-auto">
        <div className="px-4 py-1.5 rounded-full text-[11px] font-mono tracking-[0.2em] uppercase bg-[#070d1c]/80 text-emerald-300 border border-emerald-400/25 backdrop-blur-md shadow-lg">
          {Math.round(uiProgress * 100)}% Journeyed
        </div>
        <Link
          href="/"
          className="px-4 py-1.5 rounded-full text-[11px] font-mono tracking-[0.18em] uppercase bg-indigo-500/15 hover:bg-indigo-500/30 text-indigo-100 border border-indigo-400/30 backdrop-blur-md transition-all"
        >
          &larr; Home
        </Link>
      </div>

      {/* Sticky 3D WebGL Stage */}
      <div className="sticky top-0 w-screen h-screen z-10 overflow-hidden">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 4.2, -3.5], fov: 44, near: 0.25, far: 900 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <color attach="background" args={["#050814"]} />
          <fogExp2 attach="fog" args={["#081e2b", 0.0028]} />

          <EmeraldCosmosSky />

          <hemisphereLight
            args={["#a7f3d0", "#0f172a", 0.95]}
            position={[0, 60, 0]}
          />
          <directionalLight
            castShadow
            position={[-65, 56, -45]}
            intensity={2.95}
            color="#fff3db"
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-95}
            shadow-camera-right={95}
            shadow-camera-top={95}
            shadow-camera-bottom={-95}
            shadow-camera-near={5}
            shadow-camera-far={240}
            shadow-bias={-0.0004}
          />
          <directionalLight
            position={[70, 30, 65]}
            intensity={1.15}
            color="#38bdf8"
          />

          <Sparkles
            count={380}
            scale={[175, 36, 175]}
            position={[0, 8, 0]}
            size={3.0}
            speed={0.25}
            opacity={0.55}
            color="#6ee7b7"
          />
          <Sparkles
            count={240}
            scale={[165, 30, 165]}
            position={[0, 6, 0]}
            size={2.4}
            speed={0.18}
            opacity={0.45}
            color="#fde68a"
          />

          <Suspense fallback={null}>
            <SrustIQEnvironment onWalkablesReady={setWalkables} />
            <AnimatedTravellerAndCamera
              targetScroll={targetScrollRef}
              route={route}
              walkables={walkables}
              onChapterChange={setActiveChapterId}
            />
          </Suspense>
        </Canvas>

        {/* Subtle Cosmic Edge Vignette */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(16,185,129,0.03) 0%, rgba(5,8,20,0.18) 70%, rgba(5,8,20,0.68) 100%)",
          }}
        />
      </div>

      {/* Chapter Story Card Overlay */}
      <aside className="fixed left-6 md:left-10 bottom-24 z-40 max-w-md pointer-events-none">
        <div className="rounded-2xl bg-[#070d1c]/75 border border-white/15 backdrop-blur-xl px-6 py-5 shadow-[0_16px_45px_rgba(0,0,0,0.55)] transition-all duration-500">
          <div className="flex items-center gap-3 mb-1.5">
            <span
              className="text-[10px] font-mono uppercase tracking-[0.28em] px-2.5 py-0.5 rounded-full border"
              style={{
                color: activeChapter.accent,
                borderColor: `${activeChapter.accent}55`,
                backgroundColor: `${activeChapter.accent}18`,
              }}
            >
              {activeChapter.code}
            </span>
            <span className="text-xs font-serif italic text-slate-300">
              Symbol: {activeChapter.symbol}
            </span>
          </div>

          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-white">
            {activeChapter.title}{" "}
            <span className="block text-sm font-sans font-normal text-slate-300/85 mt-0.5">
              {activeChapter.subtitle}
            </span>
          </h2>

          <p className="mt-2.5 text-xs md:text-sm font-serif italic text-emerald-100/85 leading-relaxed">
            &ldquo;{activeChapter.quote}&rdquo;
          </p>
        </div>
      </aside>

      {/* Interactive 9-Worlds Constellation Navigation */}
      <div className="fixed bottom-5 left-0 right-0 z-40 flex flex-col items-center gap-2.5 px-4 pointer-events-none">
        <nav className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-[#070d1c]/80 border border-white/15 backdrop-blur-xl overflow-x-auto max-w-full shadow-lg">
          {route.chapters.slice(1, 10).map((ch) => {
            const isActive = ch.id === activeChapterId;
            return (
              <button
                key={ch.id}
                onClick={() => scrollToChapter(ch.scrollAnchor)}
                title={`${ch.title} — ${ch.symbol}`}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-indigo-500/30 text-white border border-indigo-400/60 shadow-sm"
                    : "text-slate-300/65 hover:text-white hover:bg-white/5"
                }`}
              >
                {ch.id}. {ch.title}
              </button>
            );
          })}
        </nav>

        <span className="text-[10px] font-mono uppercase tracking-[0.32em] text-emerald-300/80">
          Scroll Mouse Wheel to Walk Across All Nine Worlds &bull; Or Select a Destination
        </span>
      </div>
    </div>
  );
}