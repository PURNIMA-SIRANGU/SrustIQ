"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { NINE_DESTINATIONS_META } from "./AtlasModel";

interface CameraRigProps {
  /** Master scroll progress (0.0 to 1.0) */
  progress: number;
  activeWorldIndex: number;
  worldLocalProgress: number;
}

export function CameraRig({
  progress,
  activeWorldIndex,
  worldLocalProgress,
}: CameraRigProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0.2, 4.2));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    if (progress < 0.08) {
      // CHAPTER 01 — THE AWAKENING (00:00–00:12): Slow cinematic dolly toward sunlit Earth
      const t = progress / 0.08;
      targetPos.current.set(
        Math.sin(t * 0.5) * 0.25,
        0.18 - t * 0.08,
        3.8 - t * 1.65
      );
      targetLookAt.current.set(0, 0.12, -1.2);
    } else if (progress < 0.16) {
      // CHAPTER 02 — THE QUESTION (00:12–00:24): Camera tracks past the planetary horizon
      const t = (progress - 0.08) / 0.08;
      targetPos.current.set(
        0.22 - t * 0.22,
        0.1 + t * 0.45,
        2.15 - t * 0.65
      );
      targetLookAt.current.set(0, -0.15, -0.4);
    } else if (progress < 0.28) {
      // CHAPTER 03 — THE ATLAS APPEARS (00:24–00:36): Orbiting approach as the 3D Atlas opens & pages turn
      const t = (progress - 0.16) / 0.12;
      targetPos.current.set(
        Math.sin((1 - t) * 0.6) * 0.55,
        0.55 + t * 0.72,
        1.55 - t * 0.55
      );
      targetLookAt.current.set(0.05, -0.28, 0);
    } else if (progress < 0.36) {
      // CHAPTER 04 — THE NINE DESTINATIONS (00:36–00:45): Top-down crane push onto the illuminated Atlas map
      const t = (progress - 0.28) / 0.08;
      const firstBeacon = NINE_DESTINATIONS_META[0];
      targetPos.current.set(
        THREE.MathUtils.lerp(0, firstBeacon.x * 0.6, t),
        THREE.MathUtils.lerp(1.27, 0.42, t),
        THREE.MathUtils.lerp(1.0, 0.25, t)
      );
      targetLookAt.current.set(
        THREE.MathUtils.lerp(0, firstBeacon.x, t),
        -0.32,
        THREE.MathUtils.lerp(0, firstBeacon.z, t)
      );
    } else if (progress < 0.86) {
      // CHAPTERS 05–13 — THE NINE WORLDS (00:45–01:54):
      // Camera dives from the active Atlas map beacon straight through the 3D world corridor (-1.5 -> -7.2)
      const dest =
        NINE_DESTINATIONS_META[
          Math.max(0, Math.min(8, activeWorldIndex))
        ];

      if (worldLocalProgress < 0.18) {
        // Dive from Atlas Map Beacon into the World Portal
        const t = worldLocalProgress / 0.18;
        targetPos.current.set(
          THREE.MathUtils.lerp(dest.x * 0.5, 0, t),
          THREE.MathUtils.lerp(0.55, 0.25, t),
          THREE.MathUtils.lerp(0.5, -1.2, t)
        );
        targetLookAt.current.set(0, 0.15, THREE.MathUtils.lerp(0, -8.5, t));
      } else if (worldLocalProgress < 0.84) {
        // Continuous Cinematic Tracking Shot Through the 3D World Environment
        const t = (worldLocalProgress - 0.18) / 0.66;
        const swayX = Math.sin(t * Math.PI) * (activeWorldIndex % 2 === 0 ? 0.45 : -0.45);
        targetPos.current.set(
          swayX,
          0.25 + Math.sin(t * Math.PI) * 0.22,
          THREE.MathUtils.lerp(-1.2, -5.8, t)
        );
        targetLookAt.current.set(0, 0.32, -8.5);
      } else {
        // Pull Up & Transition Back Through the Atlas Map to the Next Destination
        const t = (worldLocalProgress - 0.84) / 0.16;
        targetPos.current.set(
          THREE.MathUtils.lerp(0, dest.x * 0.4, t),
          THREE.MathUtils.lerp(0.3, 0.85, t),
          THREE.MathUtils.lerp(-5.8, 0.65, t)
        );
        targetLookAt.current.set(0, -0.25, 0);
      }
    } else {
      // CHAPTER 14 & 15 — THE UNITY & FINAL REVEAL (01:54–02:30):
      // Wide establishing pullback revealing the open Atlas below and all 9 Worlds united in orbit above
      const t = (progress - 0.86) / 0.14;
      targetPos.current.set(
        Math.sin(t * 0.4) * 0.25,
        0.55 + t * 0.35,
        2.2 + t * 1.45
      );
      targetLookAt.current.set(0, 0.25, -1.2);
    }

    // Silky cinematographer damping
    camera.position.lerp(targetPos.current, Math.min(1, delta * 5.5));
    currentLookAt.current.lerp(targetLookAt.current, Math.min(1, delta * 6.0));
    camera.lookAt(currentLookAt.current);
  });

  return null;
}