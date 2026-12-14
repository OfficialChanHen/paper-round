"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// Deterministic pseudo-random so the printed page looks the same on every render.
const seeded = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function newsprintTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const g = canvas.getContext("2d")!;
  const display = getComputedStyle(document.documentElement).getPropertyValue("--font-big-shoulders");

  g.fillStyle = "#eef1f5";
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#13203a";
  g.font = `900 96px ${display || "sans-serif"}`;
  g.fillText("Paper Round", 48, 112);
  g.fillRect(48, 134, 928, 8);

  g.fillStyle = "#9aa5b8";
  for (let col = 0; col < 4; col++) {
    const x = 48 + col * 236;
    for (let row = 0; row < 18; row++) {
      if (col === 2 && row < 9) continue;
      const width = 180 + seeded(col * 31 + row) * 28;
      g.fillRect(x, 170 + row * 18, row % 6 === 5 ? width * 0.55 : width, 8);
    }
  }

  const cell = 20;
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 520 + c * cell;
      const y = 168 + r * cell;
      g.fillStyle = seeded(r * 9 + c + 7) > 0.78 ? "#13203a" : "#ffffff";
      g.fillRect(x, y, cell - 2, cell - 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function spiralTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#dfe5ee";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#9aa5b8";
  g.lineWidth = 4;
  g.beginPath();
  for (let a = 0; a < Math.PI * 12; a += 0.05) {
    const r = 4 + a * 3.2;
    g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
  }
  g.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface RollProps {
  position: [number, number, number];
  scale: number;
  phase: number;
  side: THREE.Texture;
  cap: THREE.Texture;
  settled: boolean;
}

// When the round is done the papers ease to a stop, like a finished delivery.
function Roll({ position, scale, phase, side, cap, settled }: RollProps) {
  const group = useRef<THREE.Group>(null);
  const paper = useRef<THREE.Mesh>(null);
  const energy = useRef(1);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime + phase;
    energy.current += ((settled ? 0 : 1) - energy.current) * Math.min(1, delta * 1.5);
    if (paper.current) paper.current.rotation.y += delta * 0.35 * energy.current;
    if (group.current) {
      group.current.position.y = position[1] + Math.sin(t * 0.9) * 0.08 * energy.current;
      group.current.rotation.x = 0.35 + Math.sin(t * 0.6) * 0.06 * energy.current;
    }
  });

  return (
    <group ref={group} position={position} scale={scale} rotation={[0.35, 0.3, -0.95]}>
      <mesh ref={paper}>
        <cylinderGeometry args={[0.55, 0.55, 2.6, 48]} />
        <meshStandardMaterial attach="material-0" map={side} roughness={0.9} />
        <meshStandardMaterial attach="material-1" map={cap} roughness={0.9} />
        <meshStandardMaterial attach="material-2" map={cap} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.575, 0.575, 0.3, 48, 1, true]} />
        <meshStandardMaterial color="#ffb400" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Rolls({ settled }: { settled: boolean }) {
  const side = useMemo(() => newsprintTexture(), []);
  const cap = useMemo(() => spiralTexture(), []);
  return (
    <>
      <Roll position={[0.1, 0, 0]} scale={1} phase={0} side={side} cap={cap} settled={settled} />
      <Roll position={[-1.25, 1.2, -2]} scale={0.55} phase={1.7} side={side} cap={cap} settled={settled} />
      <Roll position={[1.35, -1.3, -1.6]} scale={0.5} phase={3.1} side={side} cap={cap} settled={settled} />
    </>
  );
}

interface PaperSceneProps {
  active: boolean;
  settled: boolean;
  onReady: () => void;
}

export default function PaperScene({ active, settled, onReady }: PaperSceneProps) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 6], fov: 35 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      onCreated={() => onReady()}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff3d6" />
      <directionalLight position={[-4, -2, 2]} intensity={0.6} color="#8fb2ff" />
      <Rolls settled={settled} />
    </Canvas>
  );
}
