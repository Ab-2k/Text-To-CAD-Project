"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// ---------------------------------------------------------------------------
// Inner component that renders the parsed 3D scene and auto-fits the camera
// ---------------------------------------------------------------------------

function Model({
  scene,
  onCenterCalculated,
}: {
  scene: THREE.Group;
  onCenterCalculated?: (center: THREE.Vector3, maxDim: number) => void;
}) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!groupRef.current) return;

    // Compute bounding box and auto-fit camera
    const box = new THREE.Box3().setFromObject(groupRef.current);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z, 1.0);
    const fov =
      camera instanceof THREE.PerspectiveCamera ? camera.fov : 50;
    const distance =
      maxDim / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));

    camera.position.set(
      center.x + distance * 1.2,
      center.y + distance * 0.9,
      center.z + distance * 1.2
    );
    camera.lookAt(center);
    camera.updateProjectionMatrix();

    if (onCenterCalculated) {
      onCenterCalculated(center, maxDim);
    }
  }, [scene, camera, onCenterCalculated]);

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Public Viewer component
// Decodes GLB directly from in-memory ArrayBuffer to prevent blob fetch errors
// ---------------------------------------------------------------------------

interface ModelViewerProps {
  /** base64-encoded GLB data URL (data:model/gltf-binary;base64,…) */
  glbDataUrl: string;
}

export default function ModelViewer({ glbDataUrl }: ModelViewerProps) {
  const [modelScene, setModelScene] = useState<THREE.Group | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  // Derive binary buffer synchronously in useMemo
  const { buffer, decodeError } = useMemo(() => {
    if (!glbDataUrl) {
      return { buffer: null, decodeError: null };
    }
    try {
      const b64 = glbDataUrl.includes(",")
        ? glbDataUrl.split(",")[1]
        : glbDataUrl;
      const binaryStr = atob(b64);
      const len = binaryStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      return { buffer: bytes.buffer, decodeError: null };
    } catch {
      return { buffer: null, decodeError: "Failed to decode 3D model data." };
    }
  }, [glbDataUrl]);

  // Asynchronously parse the buffer
  useEffect(() => {
    if (!buffer) return;

    let active = true;
    const loader = new GLTFLoader();
    loader.parse(
      buffer,
      "",
      (gltf) => {
        if (active) {
          setModelScene(gltf.scene);
        }
      },
      (err) => {
        if (active) {
          console.error("GLTF parse error:", err);
          setParseError("Failed to parse 3D geometry.");
        }
      }
    );

    return () => {
      active = false;
    };
  }, [buffer]);

  const [centerTarget, setCenterTarget] = useState<[number, number, number]>([0, 0, 0]);
  const [modelScale, setModelScale] = useState<number>(50);

  const handleCenterCalculated = (center: THREE.Vector3, maxDim: number) => {
    setCenterTarget([center.x, center.y, center.z]);
    setModelScale(maxDim);
  };

  const activeError = decodeError || parseError;

  if (activeError) {
    return (
      <div className="flex items-center justify-center h-full text-red-400 text-sm p-4 text-center">
        {activeError}
      </div>
    );
  }

  if (!modelScene) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        Preparing 3D viewer…
      </div>
    );
  }

  const cellSize = Math.max(Math.pow(10, Math.floor(Math.log10(modelScale))) / 2, 5);
  const sectionSize = cellSize * 5;
  const fadeDist = Math.max(modelScale * 5, 200);

  return (
    <Canvas camera={{ position: [50, 50, 50], fov: 50 }}>
      <ambientLight intensity={0.65} />
      <directionalLight position={[50, 100, 50]} intensity={1.2} />
      <directionalLight position={[-50, -50, -50]} intensity={0.4} />

      <Model scene={modelScene} onCenterCalculated={handleCenterCalculated} />

      <Grid
        args={[sectionSize * 4, sectionSize * 4]}
        cellSize={cellSize}
        cellThickness={0.5}
        cellColor="#6b7280"
        sectionSize={sectionSize}
        sectionThickness={1}
        sectionColor="#9ca3af"
        fadeDistance={fadeDist}
        infiniteGrid
      />
      <OrbitControls makeDefault target={centerTarget} />
    </Canvas>
  );
}
