"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { NINE_DESTINATIONS_META } from "./AtlasModel";

interface WorldEnvironmentProps {
  /** Master scroll progress (0.0 to 1.0) */
  progress: number;
  /** Active world index (0 to 8 during Chapters 05-13, -1 otherwise) */
  activeWorldIndex: number;
  /** Local progress (0.0 to 1.0) inside the current world chapter */
  worldLocalProgress: number;
}

export function WorldEnvironment({
  progress,
  activeWorldIndex,
  worldLocalProgress,
}: WorldEnvironmentProps) {
  const { scene: earthScene } = useGLTF("/models/earth.glb");
  const earthRef = useRef<THREE.Group>(null);
  const worldStageRef = useRef<THREE.Group>(null);
  const unityConstellationRef = useRef<THREE.Group>(null);

  // Clone and normalize the 3D Earth for Chapters 01-02 (The Awakening)
  const normalizedEarth = useMemo(() => {
    const clone = earthScene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const name = mesh.name.toLowerCase();
        mesh.visible = !(
          name.includes("atmos") ||
          name.includes("glow") ||
          name.includes("halo") ||
          name.includes("bg")
        );
      }
    });
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 0) {
      const s = 2.4 / maxDim;
      clone.scale.multiplyScalar(s);
      clone.position.sub(center.multiplyScalar(s));
    }
    return clone;
  }, [earthScene]);

  // Precompute 36 architectural / environmental structures positioned along a deep Z-corridor (-2 to -18)
  const structures = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const laneOffset = 0.9 + ((i * 17) % 10) * 0.22;
      const zPos = -1.5 - i * 0.48;
      const height = 0.6 + ((i * 23) % 10) * 0.18;
      return {
        id: i,
        x: side * laneOffset,
        y: -0.5 + height * 0.5,
        z: zPos,
        height,
        scaleX: 0.22 + ((i * 13) % 5) * 0.06,
        phase: i * 0.7,
      };
    });
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;

    // 1. Chapter 01-02 Awakening Earth rotation & fly-past
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.18;
      const earthFade = 1 - THREE.MathUtils.smoothstep(progress, 0.14, 0.22);
      earthRef.current.scale.setScalar(Math.max(0.0001, earthFade));
    }

    // 2. Chapters 05-13 Active 3D World Environment visibility
    if (worldStageRef.current) {
      const inWorldZone =
        progress >= 0.35 && progress <= 0.86 ? 1 : 0;
      // Smoothly swell in and out on each world transition
      const envBell =
        inWorldZone *
        Math.sin(THREE.MathUtils.clamp(worldLocalProgress, 0, 1) * Math.PI);
      worldStageRef.current.scale.setScalar(
        THREE.MathUtils.lerp(
          worldStageRef.current.scale.x,
          envBell > 0.02 ? 1 : 0.0001,
          delta * 6
        )
      );
    }

    // 3. Chapter 14-15 Unity Constellation Ring (0.86 -> 1.00)
    if (unityConstellationRef.current) {
      const unityReveal = THREE.MathUtils.smoothstep(progress, 0.85, 0.92);
      unityConstellationRef.current.scale.setScalar(
        THREE.MathUtils.lerp(
          unityConstellationRef.current.scale.x,
          Math.max(0.0001, unityReveal),
          delta * 5
        )
      );
      unityConstellationRef.current.rotation.y = time * 0.22;
    }
  });

  const activeMeta =
    activeWorldIndex >= 0 && activeWorldIndex < NINE_DESTINATIONS_META.length
      ? NINE_DESTINATIONS_META[activeWorldIndex]
      : NINE_DESTINATIONS_META[0];

  return (
    <group>
      {/* CHAPTER 01–02: THE AWAKENING REALISTIC EARTH */}
      <group ref={earthRef} position={[0, 0.15, -1.2]} rotation={[0.28, -1.45, 0]}>
        <primitive object={normalizedEarth} />
      </group>

      {/* CHAPTERS 05–13: REAL-TIME 3D ARCHITECTURAL & ENVIRONMENTAL CORRIDOR FOR EACH OF THE 9 WORLDS */}
      <group ref={worldStageRef} scale={[0.0001, 0.0001, 0.0001]}>
        {/* Ground / Horizon Reflection Grid Plane */}
        <mesh position={[0, -0.55, -9]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 28, 32, 32]} />
          <meshStandardMaterial
            color={activeMeta.color}
            roughness={0.3}
            metalness={0.7}
            wireframe={activeWorldIndex === 1 || activeWorldIndex === 5 || activeWorldIndex === 8}
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Central Hero 3D Landmark at the Heart of the Active World (z = -8.5) */}
        <group position={[0, 0.35, -8.5]}>
          {/* World-Specific Central 3D Sculpture */}
          {activeWorldIndex % 3 === 0 && (
            // Crystalline Knowledge / Freshness Spire (pArI, pArI Shuddhi, Srustiki Moolam)
            <mesh castShadow>
              <octahedronGeometry args={[0.95, 1]} />
              <meshPhysicalMaterial
                color={activeMeta.color}
                emissive={activeMeta.color}
                emissiveIntensity={0.45}
                roughness={0.15}
                metalness={0.3}
                transmission={0.6}
                thickness={1.2}
              />
            </mesh>
          )}
          {activeWorldIndex % 3 === 1 && (
            // Precision Architectural / Surveillance / Urban Core (NAYANK, Sanchari, pArI CRM & POS)
            <mesh castShadow>
              <torusKnotGeometry args={[0.68, 0.16, 128, 24]} />
              <meshStandardMaterial
                color={activeMeta.color}
                emissive={activeMeta.color}
                emissiveIntensity={0.38}
                roughness={0.22}
                metalness={0.85}
              />
            </mesh>
          )}
          {activeWorldIndex % 3 === 2 && (
            // Orbital Vision / Marketplace / Geospatial Sphere (SAKHII, Real Estate, VisionAI)
            <mesh castShadow>
              <icosahedronGeometry args={[0.88, 2]} />
              <meshStandardMaterial
                color={activeMeta.color}
                emissive={activeMeta.color}
                emissiveIntensity={0.42}
                roughness={0.25}
                metalness={0.75}
                wireframe={activeWorldIndex === 8}
              />
            </mesh>
          )}

          {/* Rotating Gyroscopic Rings Around the World Landmark */}
          <mesh rotation={[0.5, 0.3, 0]}>
            <torusGeometry args={[1.45, 0.012, 16, 120]} />
            <meshBasicMaterial color={activeMeta.color} />
          </mesh>
          <mesh rotation={[-0.4, 0.8, 0]}>
            <torusGeometry args={[1.85, 0.008, 16, 120]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
          </mesh>
        </group>

        {/* 36 Deep-Perspective Environmental Structures that the Camera Flies Through */}
        {structures.map((st) => (
          <group key={st.id} position={[st.x, st.y, st.z]}>
            <mesh castShadow receiveShadow>
              {activeWorldIndex === 3 || activeWorldIndex === 4 || activeWorldIndex === 6 ? (
                // Natural Terraces / Mountain Peaks / Organic Pillars for Food, Travel, Empowerment
                <coneGeometry args={[st.scaleX * 2.2, st.height * 1.35, 6]} />
              ) : (
                // Futuristic Architectural Towers / Library Monoliths / Smart City Nodes
                <boxGeometry args={[st.scaleX, st.height, st.scaleX]} />
              )}
              <meshStandardMaterial
                color={activeMeta.color}
                emissive={activeMeta.color}
                emissiveIntensity={0.18}
                roughness={0.28}
                metalness={0.68}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* CHAPTER 14–15: THE UNITY — ALL 9 WORLDS CONNECTED IN ONE ORBITAL UNIVERSE */}
      <group ref={unityConstellationRef} position={[0, 0.45, -1.5]} scale={[0.0001, 0.0001, 0.0001]}>
        <mesh>
          <torusGeometry args={[1.85, 0.006, 16, 180]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[0.35, 0, 0.25]}>
          <torusGeometry args={[1.35, 0.004, 16, 160]} />
          <meshBasicMaterial color="#f8fafc" transparent opacity={0.35} />
        </mesh>

        {NINE_DESTINATIONS_META.map((dest, idx) => {
          const angle = (idx / NINE_DESTINATIONS_META.length) * Math.PI * 2;
          const rx = Math.cos(angle) * 1.85;
          const rz = Math.sin(angle) * 1.85;
          const ry = Math.sin(angle * 2) * 0.25;
          return (
            <group key={dest.id} position={[rx, ry, rz]}>
              <mesh>
                <sphereGeometry args={[0.11, 24, 24]} />
                <meshStandardMaterial
                  color={dest.color}
                  emissive={dest.color}
                  emissiveIntensity={0.9}
                  roughness={0.2}
                  metalness={0.5}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}