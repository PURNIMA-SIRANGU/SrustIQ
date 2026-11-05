"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type IntroPhase =
  | "infinity-form"
  | "infinity-flow"
  | "text-intro"
  | "spawn-in-q"
  | "emerge-from-q"
  | "ready-to-scroll";

export type WorldStage = "none" | "showcase" | "prologue" | number | "epilogue";

export interface ActiveWorldTheme {
  primary: string;
  secondary: string;
  atmosphereBg: string;
  index: number;
  earthSide: "left" | "right" | "center";
}

interface EarthModelProps {
  phase: IntroPhase;
  qElementRef: React.RefObject<HTMLSpanElement | null>;
  scrollProgress?: number;
  activeWorldStage?: WorldStage;
  onActiveWorldChange?: (theme: ActiveWorldTheme | null) => void;
}

const INDIA_LON_OFFSET = -1.45;
const INDIA_LAT_TILT = 0.32;

export const FINALE_START = 0.56;
export const FINALE_FULL = 0.68;

export const ASTEROID_PALETTE = [
  { name: "pArI", color: "#00f2fe", secondary: "#2563eb", atmosphereBg: "#042f2e", emissive: "#0284c7" },
  { name: "NAYANK", color: "#ef4444", secondary: "#1e3a8a", atmosphereBg: "#1e1b4b", emissive: "#991b1b" },
  { name: "SAKHII", color: "#fb7185", secondary: "#f97316", atmosphereBg: "#3b0724", emissive: "#be123c" },
  { name: "Srustiki Moolam", color: "#10b981", secondary: "#eab308", atmosphereBg: "#052e16", emissive: "#047857" },
  { name: "pArI Shuddhi", color: "#f8fafc", secondary: "#38bdf8", atmosphereBg: "#082f49", emissive: "#0284c7" },
  { name: "Sanchari", color: "#f97316", secondary: "#14b8a6", atmosphereBg: "#331807", emissive: "#c2410c" },
  { name: "pArI CRM & POS", color: "#8b5cf6", secondary: "#3b82f6", atmosphereBg: "#21103d", emissive: "#5b21b6" },
  { name: "Real Estate Intelligence", color: "#22c55e", secondary: "#ca8a04", atmosphereBg: "#142918", emissive: "#15803d" },
  { name: "VisionAI", color: "#39ff14", secondary: "#334155", atmosphereBg: "#092618", emissive: "#16a34a" },
];

function createRealisticMineralAsteroidGeometry(
  seed: number,
  primaryHex: string,
  secondaryHex: string,
  baseRadius = 0.128
): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(baseRadius, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  const colors = new Float32Array(pos.count * 3);
  const baseColor = new THREE.Color(primaryHex);
  const secondaryColor = new THREE.Color(secondaryHex);
  const deepCreviceColor = secondaryColor.clone().multiplyScalar(0.2);
  const brightCrystalColor = baseColor.clone().lerp(new THREE.Color("#ffffff"), 0.65);
  const vertexColor = new THREE.Color();

  const craters = [];
  for (let c = 0; c < 5; c++) {
    const phi = (((seed * 17 + c * 31) % 100) / 100) * Math.PI * 2;
    const costheta = (((seed * 29 + c * 47) % 100) / 100) * 2 - 1;
    const theta = Math.acos(costheta);
    craters.push({
      dir: new THREE.Vector3(
        Math.sin(theta) * Math.cos(phi),
        Math.sin(theta) * Math.sin(phi),
        Math.cos(theta)
      ).normalize(),
      radius: 0.32 + ((c * 13) % 10) * 0.02,
      depth: 0.35 + ((c * 11) % 10) * 0.02,
    });
  }

  const sX = 1.15 + (seed % 3) * 0.05;
  const sY = 0.82 + (seed % 2) * 0.06;
  const sZ = 0.95 + ((seed + 1) % 3) * 0.05;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();

    const facetNoise =
      Math.sin(dir.x * 5.2 + seed) * Math.cos(dir.y * 4.8 - seed) * 0.14 +
      Math.sin(dir.z * 8.0 + seed * 2.0) * 0.06;

    let craterIndent = 0;
    for (const crater of craters) {
      const dist = dir.distanceTo(crater.dir);
      if (dist < crater.radius) {
        const norm = dist / crater.radius;
        craterIndent += Math.pow(1 - norm * norm, 1.6) * crater.depth;
      }
    }

    const disp = 1.0 + facetNoise - craterIndent;
    v.multiplyScalar(disp);
    v.x *= sX;
    v.y *= sY;
    v.z *= sZ;
    pos.setXYZ(i, v.x, v.y, v.z);

    if (craterIndent > 0.04) {
      vertexColor.copy(baseColor).lerp(deepCreviceColor, Math.min(1, craterIndent * 2.8));
    } else if (facetNoise > 0.05) {
      vertexColor.copy(baseColor).lerp(brightCrystalColor, 0.7);
    } else {
      vertexColor.copy(secondaryColor).lerp(baseColor, (dir.y + 1) * 0.5);
    }

    colors[i * 3] = vertexColor.r;
    colors[i * 3 + 1] = vertexColor.g;
    colors[i * 3 + 2] = vertexColor.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function InfinityParticleBlast({ phase }: { phase: IntroPhase }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 4200;

  const {
    geometry,
    infinityTargets,
    blastVelocities,
    floatPhases,
  } = useMemo(() => {
    const initPos = new Float32Array(count * 3);
    const infTargets = new Float32Array(count * 3);
    const blastVels = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const cols = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const progress = i / count;
      const t = -Math.PI * 0.5 + progress * Math.PI * 2;
      phases[i] = Math.random() * Math.PI * 2;

      const scale = 1.35;
      const denom = 1 + Math.sin(t) * Math.sin(t);
      const ix = (scale * Math.cos(t)) / denom;
      const iy = (scale * Math.sin(t) * Math.cos(t)) / denom;
      const iz = Math.sin(t * 2) * 0.03;

      const px = ix + (Math.random() - 0.5) * 0.012;
      const py = iy + (Math.random() - 0.5) * 0.012;
      const pz = iz + (Math.random() - 0.5) * 0.012;

      infTargets[i * 3] = px;
      infTargets[i * 3 + 1] = py;
      infTargets[i * 3 + 2] = pz;

      initPos[i * 3] = px;
      initPos[i * 3 + 1] = py;
      initPos[i * 3 + 2] = pz;

      const baseAngle = Math.atan2(iy, ix);
      const blastAngle = baseAngle + (Math.random() - 0.5) * 1.35;
      const speed = 1.8 + Math.pow(Math.random(), 0.7) * 5.8;

      blastVels[i * 3] = Math.cos(blastAngle) * speed * 1.25;
      blastVels[i * 3 + 1] = Math.sin(blastAngle) * speed * 0.95;
      blastVels[i * 3 + 2] = (Math.random() - 0.45) * speed * 1.4;

      const shade = 0.84 + Math.random() * 0.16;
      cols[i * 3] = shade;
      cols[i * 3 + 1] = shade + 0.02;
      cols[i * 3 + 2] = 1.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(initPos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    geo.setDrawRange(0, 0);

    return {
      geometry: geo,
      infinityTargets: infTargets,
      blastVelocities: blastVels,
      floatPhases: phases,
    };
  }, []);

  const drawElapsedRef = useRef(0);
  const blastElapsedRef = useRef(0);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const geo = pointsRef.current.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const pos = posAttr.array as Float32Array;
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    const time = state.clock.elapsedTime;

    if (phase === "infinity-form") {
      blastElapsedRef.current = 0;
      drawElapsedRef.current += delta;

      const rawProgress = Math.min(1, drawElapsedRef.current / 2.0);
      const easedDraw =
        rawProgress < 0.5
          ? 2 * rawProgress * rawProgress
          : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2;

      const visibleCount = Math.floor(easedDraw * count);
      geo.setDrawRange(0, visibleCount);

      for (let i = 0; i < visibleCount; i++) {
        const i3 = i * 3;
        const tx = infinityTargets[i3];
        const ty = infinityTargets[i3 + 1];
        const tz = infinityTargets[i3 + 2];

        const rippleY = Math.sin(tx * 2.6 + time * 2.4) * 0.022;
        const rippleZ = Math.cos(tx * 2.0 + time * 1.8) * 0.03;

        pos[i3] = tx;
        pos[i3 + 1] = ty + rippleY;
        pos[i3 + 2] = tz + rippleZ;
      }

      mat.opacity = THREE.MathUtils.lerp(mat.opacity, 0.98, delta * 5.0);
      mat.size = 0.022;
      posAttr.needsUpdate = true;
    } else {
      geo.setDrawRange(0, count);
      blastElapsedRef.current += delta;
      const tBlast = blastElapsedRef.current;

      const burstForce = Math.exp(-tBlast * 2.1) * 1.65 + 0.04;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const p = floatPhases[i];

        const floatWaveX = Math.sin(time * 1.1 + p) * 0.18;
        const floatWaveY = Math.cos(time * 0.95 + p * 1.3) * 0.18 + 0.05;
        const floatWaveZ = Math.sin(time * 0.8 + p * 0.7) * 0.12;

        pos[i3] += (blastVelocities[i3] * burstForce + floatWaveX) * delta;
        pos[i3 + 1] +=
          (blastVelocities[i3 + 1] * burstForce + floatWaveY) * delta;
        pos[i3 + 2] +=
          (blastVelocities[i3 + 2] * burstForce + floatWaveZ) * delta;
      }

      const targetOpacity =
        phase === "infinity-flow"
          ? 0.75
          : phase === "text-intro"
          ? 0.42
          : 0.15;
      mat.opacity = THREE.MathUtils.lerp(
        mat.opacity,
        targetOpacity,
        delta * 2.0
      );
      mat.size = THREE.MathUtils.lerp(mat.size, 0.015, delta * 1.8);
      posAttr.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.022}
        vertexColors
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export function EarthModel({
  phase,
  qElementRef,
  scrollProgress = 0,
  onActiveWorldChange,
}: EarthModelProps) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const planetSpinGroupRef = useRef<THREE.Group>(null);
  const orbitTiltGroupRef = useRef<THREE.Group>(null);
  const orbitRingRef = useRef<THREE.Group>(null);
  const stonesGroupRef = useRef<THREE.Group>(null);

  const goldenStoneGroupRef = useRef<THREE.Group>(null);
  const goldenLightRef = useRef<THREE.PointLight>(null);
  const goldenStoneMeshRef = useRef<THREE.Mesh>(null);
  const goldenStoneMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const goldenHaloRef = useRef<THREE.Mesh>(null);
  const goldenBlastSphereRef = useRef<THREE.Mesh>(null);

  const { camera } = useThree();
  const { scene } = useGLTF("/models/earth.glb");

  const [hovered, setHovered] = useState(false);
  const [isConverging, setIsConverging] = useState(false);

  const spinSpeedRef = useRef(0.28);
  const orbitAngleRef = useRef(0);
  const convergenceTimeRef = useRef(0);
  const lastReportedKeyRef = useRef<string>("none");

  const mouse = useRef({ x: 0, y: 0 });
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const dirVec = useMemo(() => new THREE.Vector3(), []);
  const worldStonePos = useMemo(() => new THREE.Vector3(), []);

  const ORBIT_RADIUS = 1.22;

  const asteroidGeometries = useMemo(() => {
    return ASTEROID_PALETTE.map((stone, idx) =>
      createRealisticMineralAsteroidGeometry(
        idx + 1,
        stone.color,
        stone.secondary,
        0.128
      )
    );
  }, []);

  const goldenMasterStoneGeometry = useMemo(() => {
    return createRealisticMineralAsteroidGeometry(
      99,
      "#fde047",
      "#d97706",
      0.26
    );
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleTriggerConverge = () => {
      setIsConverging(true);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("srustiq-converge", handleTriggerConverge);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("srustiq-converge", handleTriggerConverge);
    };
  }, []);

  const getQWorldPosition = () => {
    if (!qElementRef.current) return { x: 0, y: 0 };
    const rect = qElementRef.current.getBoundingClientRect();

    const pixelX = rect.left + rect.width * 0.5;
    const pixelY = rect.top + rect.height * 0.44;

    const ndcX = (pixelX / window.innerWidth) * 2 - 1;
    const ndcY = -(pixelY / window.innerHeight) * 2 + 1;

    tempVec.set(ndcX, ndcY, 0.5);
    tempVec.unproject(camera);
    dirVec.copy(tempVec).sub(camera.position).normalize();
    const distanceToZeroPlane = -camera.position.z / dirVec.z;
    const worldPos = tempVec
      .copy(camera.position)
      .add(dirVec.multiplyScalar(distanceToZeroPlane));

    return { x: worldPos.x, y: worldPos.y };
  };

  // EXACT Earth normalization from Second Code (untouched native Earth colors, no offsetHSL)
  const normalizedScene = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const name = mesh.name.toLowerCase();
        if (
          name.includes("atmos") ||
          name.includes("glow") ||
          name.includes("halo") ||
          name.includes("bg") ||
          name.includes("background")
        ) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
        }
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);

    if (maxDim > 0) {
      const scale = 1.65 / maxDim;
      clone.scale.multiplyScalar(scale);
      clone.position.sub(center.multiplyScalar(scale));
    }

    return clone;
  }, [scene]);

  useFrame((state, delta) => {
    if (!earthGroupRef.current || !planetSpinGroupRef.current) return;

    const qWorld = getQWorldPosition();

    if (isConverging) {
      convergenceTimeRef.current += delta;
    }
    const ct = convergenceTimeRef.current;

    const gatherPhase = THREE.MathUtils.smoothstep(ct, 0.0, 0.85);
    const goldenFormPhase = THREE.MathUtils.smoothstep(ct, 0.55, 1.30);
    const blastPhase = THREE.MathUtils.smoothstep(ct, 1.25, 2.05);

    const finaleFactor = isConverging
      ? 1
      : THREE.MathUtils.smoothstep(scrollProgress, FINALE_START, FINALE_FULL);

    let targetCameraZ = 2.8;
    if (phase === "emerge-from-q") {
      targetCameraZ = 2.4;
    } else if (phase === "ready-to-scroll") {
      const earlyProgress = Math.min(1, scrollProgress / FINALE_START);
      const midScrollZ = 3.15 + earlyProgress * 0.22;
      targetCameraZ = THREE.MathUtils.lerp(
        midScrollZ,
        2.88 - goldenFormPhase * 0.35,
        finaleFactor
      );
    }

    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      targetCameraZ,
      delta * 2.4
    );

    if (
      phase === "infinity-form" ||
      phase === "infinity-flow" ||
      phase === "text-intro"
    ) {
      earthGroupRef.current.position.set(qWorld.x, qWorld.y, 0);
      earthGroupRef.current.scale.setScalar(0.0001);
    } else if (phase === "spawn-in-q") {
      earthGroupRef.current.position.x = THREE.MathUtils.lerp(
        earthGroupRef.current.position.x,
        qWorld.x,
        delta * 15
      );
      earthGroupRef.current.position.y = THREE.MathUtils.lerp(
        earthGroupRef.current.position.y,
        qWorld.y,
        delta * 15
      );
      const nextScale = THREE.MathUtils.lerp(
        earthGroupRef.current.scale.x,
        0.075,
        delta * 7
      );
      earthGroupRef.current.scale.setScalar(nextScale);
    } else {
      const floatWave = Math.sin(state.clock.elapsedTime * 1.1) * 0.022;
      const baseTargetY = phase === "emerge-from-q" ? -0.12 : -0.18;
      const earlyProgress = Math.min(1, scrollProgress / FINALE_START);
      const normalScrollY = baseTargetY + floatWave + earlyProgress * 0.1;
      const finaleY = -0.12 + floatWave;
      const targetY = THREE.MathUtils.lerp(
        normalScrollY,
        finaleY,
        finaleFactor
      );

      earthGroupRef.current.position.x = THREE.MathUtils.lerp(
        earthGroupRef.current.position.x,
        0,
        delta * 3.0
      );
      earthGroupRef.current.position.y = THREE.MathUtils.lerp(
        earthGroupRef.current.position.y,
        targetY,
        delta * 3.0
      );

      const midScale = Math.max(0.78, 0.94 - earlyProgress * 0.12);
      const targetScale = THREE.MathUtils.lerp(midScale, 1.14, finaleFactor);
      const nextScale = THREE.MathUtils.lerp(
        earthGroupRef.current.scale.x,
        targetScale,
        delta * 2.8
      );
      earthGroupRef.current.scale.setScalar(nextScale);
    }

    if (
      phase === "infinity-form" ||
      phase === "infinity-flow" ||
      phase === "text-intro" ||
      phase === "spawn-in-q" ||
      phase === "emerge-from-q"
    ) {
      planetSpinGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        planetSpinGroupRef.current.rotation.y,
        INDIA_LON_OFFSET + mouse.current.x * 0.08,
        delta * 4
      );
      planetSpinGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        planetSpinGroupRef.current.rotation.x,
        INDIA_LAT_TILT - mouse.current.y * 0.08,
        delta * 4
      );
    } else {
      const targetSpin = hovered ? 0.62 : 0.25;
      spinSpeedRef.current = THREE.MathUtils.lerp(
        spinSpeedRef.current,
        targetSpin + gatherPhase * 1.4,
        delta * 2.5
      );
      planetSpinGroupRef.current.rotation.y += delta * spinSpeedRef.current;
      planetSpinGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        planetSpinGroupRef.current.rotation.x,
        INDIA_LAT_TILT - mouse.current.y * 0.08,
        delta * 2.5
      );
    }

    // 9 Stones Orbit & Convergence Transitions (Preserved from First Code)
    const ringSpeed = (hovered ? 0.44 : 0.26) + gatherPhase * 5.2;
    orbitAngleRef.current += delta * ringSpeed;

    if (orbitTiltGroupRef.current) {
      orbitTiltGroupRef.current.position.z = THREE.MathUtils.lerp(
        0,
        1.22,
        gatherPhase
      );
      orbitTiltGroupRef.current.position.y = THREE.MathUtils.lerp(
        0,
        0.12,
        gatherPhase
      );
      orbitTiltGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        1.32,
        0.35,
        gatherPhase
      );
    }

    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.z = orbitAngleRef.current;
    }

    if (stonesGroupRef.current) {
      const children = stonesGroupRef.current.children;
      let frontStoneIndex = -1;
      let bestFrontScore = -999;

      const currentOrbitRadius = ORBIT_RADIUS * (1 - gatherPhase);
      const mergeFade = 1 - THREE.MathUtils.smoothstep(ct, 0.68, 0.98);

      for (let i = 0; i < children.length; i++) {
        const stoneHolder = children[i] as THREE.Group;
        const angle = (i / ASTEROID_PALETTE.length) * Math.PI * 2;

        stoneHolder.position.x = Math.cos(angle) * currentOrbitRadius;
        stoneHolder.position.y = Math.sin(angle) * currentOrbitRadius;
        stoneHolder.position.z = Math.sin(angle * 3 + ct * 8) * 0.08 * gatherPhase;

        const targetStoneScale = finaleFactor * mergeFade;
        const currentStoneScale = THREE.MathUtils.lerp(
          stoneHolder.scale.x,
          targetStoneScale,
          delta * 8.0
        );
        stoneHolder.scale.setScalar(currentStoneScale);

        stoneHolder.rotation.x += delta * (0.4 + (i % 3) * 0.15 + gatherPhase * 4);
        stoneHolder.rotation.y += delta * (0.5 + (i % 2) * 0.2 + gatherPhase * 4);

        stoneHolder.getWorldPosition(worldStonePos);
        if (worldStonePos.z > 0.15) {
          const frontScore =
            worldStonePos.z * 1.5 - Math.abs(worldStonePos.x) * 1.2;
          if (frontScore > bestFrontScore) {
            bestFrontScore = frontScore;
            frontStoneIndex = i;
          }
        }
      }

      for (let i = 0; i < children.length; i++) {
        const stoneMesh = children[i].children[0] as THREE.Mesh;
        if (stoneMesh && finaleFactor > 0.25) {
          const isMiddle = i === frontStoneIndex && !isConverging;
          const targetMeshScale = isMiddle ? 1.32 : 1.0;
          stoneMesh.scale.setScalar(
            THREE.MathUtils.lerp(stoneMesh.scale.x, targetMeshScale, delta * 4.5)
          );
        }
      }

      const nextTheme =
        !isConverging && finaleFactor > 0.35 && frontStoneIndex !== -1
          ? ASTEROID_PALETTE[frontStoneIndex]
          : null;

      const nextKey = nextTheme ? `${frontStoneIndex}` : "none";

      if (nextKey !== lastReportedKeyRef.current) {
        lastReportedKeyRef.current = nextKey;
        onActiveWorldChange?.(
          nextTheme
            ? {
                primary: nextTheme.color,
                secondary: nextTheme.secondary,
                atmosphereBg: nextTheme.atmosphereBg,
                index: frontStoneIndex,
                earthSide: "center",
              }
            : null
        );
      }
    }

    if (
      goldenStoneGroupRef.current &&
      goldenStoneMeshRef.current &&
      goldenStoneMatRef.current &&
      goldenHaloRef.current &&
      goldenBlastSphereRef.current
    ) {
      const showGold = goldenFormPhase > 0.01;
      goldenStoneGroupRef.current.visible = showGold;

      // Keep golden light strictly at 0 until convergence forms so Earth never turns yellow!
      if (goldenLightRef.current) {
        goldenLightRef.current.intensity = showGold ? goldenFormPhase * 12.0 : 0;
      }

      const targetGoldScale = showGold
        ? goldenFormPhase * (1.35 + blastPhase * 1.8)
        : 0.0001;
      goldenStoneGroupRef.current.scale.setScalar(targetGoldScale);

      goldenStoneMeshRef.current.rotation.y += delta * (1.8 + blastPhase * 5.0);
      goldenStoneMeshRef.current.rotation.x += delta * (1.1 + blastPhase * 3.0);

      goldenStoneMatRef.current.emissiveIntensity =
        2.2 + goldenFormPhase * 3.5 + Math.pow(blastPhase, 2) * 35.0;

      const haloScale =
        1.0 + Math.sin(state.clock.elapsedTime * 14) * 0.08 + blastPhase * 3.5;
      goldenHaloRef.current.scale.setScalar(haloScale);

      const blastScale =
        blastPhase > 0.01 ? Math.pow(blastPhase, 2.2) * 28.0 : 0.0001;
      goldenBlastSphereRef.current.scale.setScalar(blastScale);
    }
  });

  const showOrbits = phase === "emerge-from-q" || phase === "ready-to-scroll";

  return (
    <group ref={earthGroupRef} scale={[0.0001, 0.0001, 0.0001]}>
      {/* PLAIN EARTH GLOBE FROM SECOND CODE (No extra lights or yellow tinting) */}
      <group
        ref={planetSpinGroupRef}
        rotation={[INDIA_LAT_TILT, INDIA_LON_OFFSET, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <primitive object={normalizedScene} />
      </group>

      {/* Golden Master Stone Convergence & Blast (Strictly hidden until triggered) */}
      <group
        ref={goldenStoneGroupRef}
        visible={false}
        position={[0, 0.12, 1.22]}
        scale={[0.0001, 0.0001, 0.0001]}
      >
        <pointLight ref={goldenLightRef} color="#fde047" intensity={0} distance={6} />

        <mesh ref={goldenStoneMeshRef} geometry={goldenMasterStoneGeometry}>
          <meshPhysicalMaterial
            ref={goldenStoneMatRef}
            vertexColors
            flatShading
            color="#fde047"
            emissive="#f59e0b"
            emissiveIntensity={2.5}
            roughness={0.18}
            metalness={0.78}
            clearcoat={1.0}
            clearcoatRoughness={0.08}
          />
        </mesh>

        <mesh ref={goldenHaloRef}>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshBasicMaterial
            color="#fef08a"
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <mesh ref={goldenBlastSphereRef} scale={[0.0001, 0.0001, 0.0001]}>
          <sphereGeometry args={[0.5, 32, 32]} />
          <meshBasicMaterial
            color="#fffbeb"
            transparent
            opacity={0.98}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Orbital Ring + 9 Stones Logic from First Code */}
      {showOrbits && (
        <group ref={orbitTiltGroupRef} rotation={[1.32, -0.18, 0.08]}>
          <group ref={orbitRingRef}>
            <mesh visible={!isConverging}>
              <torusGeometry args={[ORBIT_RADIUS, 0.0038, 16, 200]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
            </mesh>

            <mesh rotation={[0.1, 0.18, 0]} visible={!isConverging}>
              <torusGeometry args={[1.08, 0.0016, 16, 180]} />
              <meshBasicMaterial color="#94a3b8" transparent opacity={0.24} />
            </mesh>

            <group ref={stonesGroupRef}>
              {ASTEROID_PALETTE.map((stone, idx) => {
                const angle = (idx / ASTEROID_PALETTE.length) * Math.PI * 2;
                const x = Math.cos(angle) * ORBIT_RADIUS;
                const y = Math.sin(angle) * ORBIT_RADIUS;
                return (
                  <group
                    key={stone.name}
                    position={[x, y, 0]}
                    scale={[0.0001, 0.0001, 0.0001]}
                  >
                    <mesh geometry={asteroidGeometries[idx]}>
                      <meshPhysicalMaterial
                        vertexColors
                        flatShading
                        transparent
                        opacity={1}
                        emissive={stone.emissive}
                        emissiveIntensity={0.75}
                        roughness={0.35}
                        metalness={0.45}
                        clearcoat={0.9}
                        clearcoatRoughness={0.15}
                      />
                    </mesh>
                  </group>
                );
              })}
            </group>
          </group>
        </group>
      )}
    </group>
  );
}

useGLTF.preload("/models/earth.glb");