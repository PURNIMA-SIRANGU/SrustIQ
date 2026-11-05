"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface AtlasModelProps {
  /** Master timeline progress (0.0 to 1.0) */
  progress: number;
}

export const NINE_DESTINATIONS_META = [
  { id: 1, name: "pArI", world: "EDUCATION WORLD", color: "#0ea5e9", x: -0.62, z: -0.28 },
  { id: 2, name: "NAYANK", world: "SAFETY WORLD", color: "#3b82f6", x: -0.32, z: 0.22 },
  { id: 3, name: "SAKHII", world: "GIFTS WORLD", color: "#f43f5e", x: -0.14, z: -0.18 },
  { id: 4, name: "pArI Shuddhi", world: "FOOD WORLD", color: "#10b981", x: 0.14, z: 0.26 },
  { id: 5, name: "Sanchari", world: "TRAVEL WORLD", color: "#f97316", x: 0.34, z: -0.24 },
  { id: 6, name: "Real Estate Intelligence", world: "PLACES WORLD", color: "#eab308", x: 0.58, z: 0.16 },
  { id: 7, name: "Srustiki Moolam", world: "WOMEN EMPOWERMENT WORLD", color: "#14b8a6", x: -0.46, z: 0.04 },
  { id: 8, name: "pArI CRM & POS", world: "ESSENTIALS WORLD", color: "#6366f1", x: 0.04, z: 0.02 },
  { id: 9, name: "VisionAI", world: "VISION WORLD", color: "#22c55e", x: 0.46, z: -0.04 },
];

export function AtlasModel({ progress }: AtlasModelProps) {
  const atlasGroupRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const pagePivotRefs = useRef<(THREE.Group | null)[]>([]);
  const mapContentRef = useRef<THREE.Group>(null);
  const beaconsGroupRef = useRef<THREE.Group>(null);

  const leyLineGeometry = useMemo(() => {
    const pts = NINE_DESTINATIONS_META.map(
      (d) => new THREE.Vector3(d.x, 0.03, d.z)
    );
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 100, 0.004, 8, true);
  }, []);

  useFrame((state, delta) => {
    if (!atlasGroupRef.current) return;

    const emergeProgress = THREE.MathUtils.smoothstep(progress, 0.13, 0.20);
    const unityPullback = THREE.MathUtils.smoothstep(progress, 0.86, 0.96);

    const floatY = Math.sin(state.clock.elapsedTime * 1.2) * 0.03;

    const targetScale =
      emergeProgress > 0.01
        ? THREE.MathUtils.lerp(0.001, 1.0, emergeProgress)
        : 0.0001;
    atlasGroupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(atlasGroupRef.current.scale.x, targetScale, delta * 6)
    );

    atlasGroupRef.current.position.y = THREE.MathUtils.lerp(
      atlasGroupRef.current.position.y,
      -0.35 + floatY - unityPullback * 0.4,
      delta * 5
    );

    const openProgress = THREE.MathUtils.smoothstep(progress, 0.18, 0.25);
    if (frontCoverPivotRef.current) {
      const targetCoverAngle = openProgress * Math.PI * 0.94;
      frontCoverPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        frontCoverPivotRef.current.rotation.z,
        targetCoverAngle,
        delta * 7
      );
    }

    for (let i = 0; i < 5; i++) {
      const pagePivot = pagePivotRefs.current[i];
      if (pagePivot) {
        const pageStart = 0.195 + i * 0.012;
        const pageEnd = pageStart + 0.045;
        const pTurn = THREE.MathUtils.smoothstep(progress, pageStart, pageEnd);
        const targetPageAngle = pTurn * (Math.PI * 0.91 - i * 0.015);
        pagePivot.rotation.z = THREE.MathUtils.lerp(
          pagePivot.rotation.z,
          targetPageAngle,
          delta * 7
        );
      }
    }

    const mapReveal = THREE.MathUtils.smoothstep(progress, 0.24, 0.31);
    if (mapContentRef.current) {
      mapContentRef.current.scale.y = THREE.MathUtils.lerp(
        mapContentRef.current.scale.y,
        Math.max(0.001, mapReveal),
        delta * 6
      );
    }

    if (beaconsGroupRef.current) {
      const children = beaconsGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const beacon = children[i];
        const staggerReveal = THREE.MathUtils.smoothstep(
          progress,
          0.26 + i * 0.008,
          0.31 + i * 0.008
        );
        beacon.scale.setScalar(
          THREE.MathUtils.lerp(beacon.scale.x, staggerReveal, delta * 8)
        );
        beacon.rotation.y += delta * 1.2;
      }
    }
  });

  return (
    <group
      ref={atlasGroupRef}
      position={[0, -0.35, 0]}
      scale={[0.0001, 0.0001, 0.0001]}
    >
      {/* Back Cover & Right Page Block (Stationary Base) */}
      <mesh position={[0.48, -0.03, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.96, 0.04, 1.32]} />
        <meshStandardMaterial color="#1c1917" roughness={0.45} metalness={0.35} />
      </mesh>

      {/* Gold-Trimmed Spine (rotation placed on mesh) */}
      <mesh
        position={[0, -0.02, 0]}
        rotation={[Math.PI * 0.5, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[0.045, 0.045, 1.32, 24]} />
        <meshStandardMaterial color="#b45309" roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Right Parchment Page Block */}
      <mesh position={[0.46, 0.005, 0]} receiveShadow>
        <boxGeometry args={[0.9, 0.03, 1.24]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.65} metalness={0.05} />
      </mesh>

      {/* Articulated Front Cover Pivot (Swings Open to the Left) */}
      <group ref={frontCoverPivotRef} position={[0, 0.02, 0]}>
        <mesh position={[0.48, 0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.035, 1.32]} />
          <meshStandardMaterial color="#1c1917" roughness={0.4} metalness={0.4} />
        </mesh>
        {/* Brushed Gold Compass Emblem on Cover */}
        <mesh position={[0.48, 0.04, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <ringGeometry args={[0.18, 0.24, 32]} />
          <meshStandardMaterial
            color="#f59e0b"
            roughness={0.25}
            metalness={0.88}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* 5 Articulated Turning Pages */}
      {[0, 1, 2, 3, 4].map((pageIdx) => (
        <group
          key={pageIdx}
          ref={(el) => {
            pagePivotRefs.current[pageIdx] = el;
          }}
          position={[0, 0.022 - pageIdx * 0.003, 0]}
        >
          <mesh position={[0.45, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.004, 1.22]} />
            <meshStandardMaterial color="#f5f5f4" roughness={0.6} metalness={0.05} />
          </mesh>
        </group>
      ))}

      {/* Illuminated Geographical Map & 9 World Beacons Across the Open Atlas Spread */}
      <group ref={mapContentRef} position={[0, 0.025, 0]} scale={[1, 0.001, 1]}>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <ringGeometry args={[0.25, 0.256, 64]} />
          <meshBasicMaterial
            color="#d97706"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <ringGeometry args={[0.52, 0.526, 64]} />
          <meshBasicMaterial
            color="#0284c7"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Connecting Golden Ley-Lines */}
        <mesh geometry={leyLineGeometry}>
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.65} />
        </mesh>

        {/* 9 Distinctive 3D Destination Beacons on the Open Map */}
        <group ref={beaconsGroupRef}>
          {NINE_DESTINATIONS_META.map((dest) => (
            <group
              key={dest.id}
              position={[dest.x, 0.04, dest.z]}
              scale={[0.001, 0.001, 0.001]}
            >
              <mesh position={[0, 0.04, 0]}>
                <octahedronGeometry args={[0.042, 0]} />
                <meshStandardMaterial
                  color={dest.color}
                  emissive={dest.color}
                  emissiveIntensity={1.4}
                  roughness={0.2}
                  metalness={0.8}
                />
              </mesh>
              <mesh rotation={[-Math.PI * 0.5, 0, 0]}>
                <ringGeometry args={[0.04, 0.062, 24]} />
                <meshBasicMaterial color={dest.color} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}