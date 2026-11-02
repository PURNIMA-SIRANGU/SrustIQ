"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type IntroPhase =
  | "text-intro"
  | "spawn-in-q"
  | "emerge-from-q"
  | "ready-to-scroll"
  | "exiting";

interface EarthModelProps {
  phase: IntroPhase;
  qElementRef: React.RefObject<HTMLSpanElement | null>;
}

const INDIA_LON_OFFSET = -1.45;
const INDIA_LAT_TILT = 0.32;

export function EarthModel({ phase, qElementRef }: EarthModelProps) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const { scene } = useGLTF("/models/earth.glb");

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
      const scale = 2.2 / maxDim;
      clone.scale.multiplyScalar(scale);
      clone.position.sub(center.multiplyScalar(scale));
    }

    return clone;
  }, [scene]);

  useFrame((_, delta) => {
    if (!earthGroupRef.current) return;

    const qWorld = getQWorldPosition();

    let targetCameraZ = 2.8;
    if (phase === "emerge-from-q") {
      targetCameraZ = 1.9;
    } else if (phase === "ready-to-scroll" || phase === "exiting") {
      targetCameraZ = 3.05;
    }

    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      targetCameraZ,
      delta * 2.4
    );

    if (phase === "text-intro") {
      earthGroupRef.current.position.set(qWorld.x, qWorld.y, 0);
      earthGroupRef.current.scale.setScalar(0.001);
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
      // Adjusted targetY slightly lower (-0.05 instead of 0.18/0.32) so the top pole is fully visible
      const targetY = phase === "emerge-from-q" ? -0.02 : -0.05;
      earthGroupRef.current.position.x = THREE.MathUtils.lerp(
        earthGroupRef.current.position.x,
        0,
        delta * 3.2
      );
      earthGroupRef.current.position.y = THREE.MathUtils.lerp(
        earthGroupRef.current.position.y,
        targetY,
        delta * 3.2
      );
      const nextScale = THREE.MathUtils.lerp(
        earthGroupRef.current.scale.x,
        1.0,
        delta * 3.0
      );
      earthGroupRef.current.scale.setScalar(nextScale);
    }

    if (
      phase === "text-intro" ||
      phase === "spawn-in-q" ||
      phase === "emerge-from-q"
    ) {
      earthGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        earthGroupRef.current.rotation.y,
        INDIA_LON_OFFSET + mouse.current.x * 0.1,
        delta * 4
      );
      earthGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        earthGroupRef.current.rotation.x,
        INDIA_LAT_TILT - mouse.current.y * 0.1,
        delta * 4
      );
    } else {
      earthGroupRef.current.rotation.y += delta * 0.38;
      earthGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        earthGroupRef.current.rotation.x,
        0.18 - mouse.current.y * 0.12,
        delta * 2.5
      );
    }
  });

  return (
    <group
      ref={earthGroupRef}
      rotation={[INDIA_LAT_TILT, INDIA_LON_OFFSET, 0]}
      scale={[0.001, 0.001, 0.001]}
    >
      <primitive object={normalizedScene} />
    </group>
  );
}

useGLTF.preload("/models/earth.glb");