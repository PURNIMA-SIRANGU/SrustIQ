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

interface EarthModelProps {
  phase: IntroPhase;
  qElementRef: React.RefObject<HTMLSpanElement | null>;
  scrollProgress?: number;
}

const INDIA_LON_OFFSET = -1.45;
const INDIA_LAT_TILT = 0.32;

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
      // Ordered angle t from -PI/2 so drawing starts right at the center crossover!
      const progress = i / count;
      const t = -Math.PI * 0.5 + progress * Math.PI * 2;
      phases[i] = Math.random() * Math.PI * 2;

      // 1. Crisp Single-Line Infinity Curve (Lemniscate of Bernoulli)
      const scale = 1.35;
      const denom = 1 + Math.sin(t) * Math.sin(t);
      const ix = (scale * Math.cos(t)) / denom;
      const iy = (scale * Math.sin(t) * Math.cos(t)) / denom;
      const iz = Math.sin(t * 2) * 0.03;

      // Tight single-line target so the stroke looks like a continuous drawn line
      const px = ix + (Math.random() - 0.5) * 0.012;
      const py = iy + (Math.random() - 0.5) * 0.012;
      const pz = iz + (Math.random() - 0.5) * 0.012;

      infTargets[i * 3] = px;
      infTargets[i * 3 + 1] = py;
      infTargets[i * 3 + 2] = pz;

      // Place initial positions directly along the curve so setDrawRange traces it cleanly
      initPos[i * 3] = px;
      initPos[i * 3 + 1] = py;
      initPos[i * 3 + 2] = pz;

      // 2. Explosive 360-degree outward blast velocities
      const baseAngle = Math.atan2(iy, ix);
      const blastAngle = baseAngle + (Math.random() - 0.5) * 1.35;
      const speed = 1.8 + Math.pow(Math.random(), 0.7) * 5.8;

      blastVels[i * 3] = Math.cos(blastAngle) * speed * 1.25;
      blastVels[i * 3 + 1] = Math.sin(blastAngle) * speed * 0.95;
      blastVels[i * 3 + 2] = (Math.random() - 0.45) * speed * 1.4;

      // Liquid Silver, Platinum White & Soft Ice Palette
      const shade = 0.84 + Math.random() * 0.16;
      cols[i * 3] = shade;
      cols[i * 3 + 1] = shade + 0.02;
      cols[i * 3 + 2] = 1.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(initPos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    // Start with 0 points drawn so it traces from 0 -> count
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
      // STAGE 1: Progressively draw the infinity symbol from 0% to 100% over 2.0 seconds
      blastElapsedRef.current = 0;
      drawElapsedRef.current += delta;

      // Smooth ease-in-out stroke drawing progress
      const rawProgress = Math.min(1, drawElapsedRef.current / 2.0);
      const easedDraw =
        rawProgress < 0.5
          ? 2 * rawProgress * rawProgress
          : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2;

      const visibleCount = Math.floor(easedDraw * count);
      geo.setDrawRange(0, visibleCount);

      // Subtle living silk ripple along the drawn portion of the infinity line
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
      // STAGE 2: Ensure full count is visible and blast outward with floaty air-drag deceleration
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
}: EarthModelProps) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const orbitRingRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const { scene } = useGLTF("/models/earth.glb");

  const [hovered, setHovered] = useState(false);
  const spinSpeedRef = useRef(0.28);

  const mouse = useRef({ x: 0, y: 0 });
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const dirVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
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
    if (!earthGroupRef.current) return;

    const qWorld = getQWorldPosition();

    let targetCameraZ = 2.8;
    if (phase === "emerge-from-q") {
      targetCameraZ = 2.4;
    } else if (phase === "ready-to-scroll") {
      targetCameraZ = 3.15 + scrollProgress * 0.4;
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
      const floatWave = Math.sin(state.clock.elapsedTime * 1.1) * 0.025;
      const baseTargetY = phase === "emerge-from-q" ? -0.12 : -0.18;
      // Gently rises toward center as the top SrustIQ hero title disappears on scroll
      const targetY = baseTargetY + floatWave + scrollProgress * 0.14;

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

      const targetScale = Math.max(0.76, 0.94 - scrollProgress * 0.14);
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
      earthGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        earthGroupRef.current.rotation.y,
        INDIA_LON_OFFSET + mouse.current.x * 0.08,
        delta * 4
      );
      earthGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        earthGroupRef.current.rotation.x,
        INDIA_LAT_TILT - mouse.current.y * 0.08,
        delta * 4
      );
    } else {
      const targetSpin = hovered ? 0.62 : 0.28;
      spinSpeedRef.current = THREE.MathUtils.lerp(
        spinSpeedRef.current,
        targetSpin,
        delta * 2.5
      );
      earthGroupRef.current.rotation.y += delta * spinSpeedRef.current;
      earthGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        earthGroupRef.current.rotation.x,
        0.22 - mouse.current.y * 0.08,
        delta * 2.5
      );
    }

    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.z += delta * (hovered ? 0.32 : 0.14);
    }
  });

  const showOrbits = phase === "emerge-from-q" || phase === "ready-to-scroll";

  return (
    <group
      ref={earthGroupRef}
      rotation={[INDIA_LAT_TILT, INDIA_LON_OFFSET, 0]}
      scale={[0.0001, 0.0001, 0.0001]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <primitive object={normalizedScene} />

      {showOrbits && (
        <group ref={orbitRingRef} rotation={[1.38, -0.22, 0.15]}>
          <mesh>
            <torusGeometry args={[1.25, 0.0024, 16, 180]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.34} />
          </mesh>
          <mesh rotation={[0.14, 0.25, 0]}>
            <torusGeometry args={[1.08, 0.0015, 16, 180]} />
            <meshBasicMaterial color="#94a3b8" transparent opacity={0.22} />
          </mesh>
          <mesh position={[1.25, 0, 0]}>
            <sphereGeometry args={[0.018, 16, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-0.85, 0.88, 0.06]}>
            <sphereGeometry args={[0.013, 16, 16]} />
            <meshBasicMaterial color="#cbd5e1" />
          </mesh>
        </group>
      )}
    </group>
  );
}

useGLTF.preload("/models/earth.glb");