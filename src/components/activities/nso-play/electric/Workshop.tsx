"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { WorldTheme } from "../world/Frame";
import { RoomEnv, FitCamera, Halo, Matte, Metal, type V3 } from "../world/parts";

/** Class 7 "Electric Current and its Effects": a bright brick workshop. */
export const SHOP: WorldTheme = {
  place: "The electric workshop",
  bg: "#FFF3DC",
  air: "#E9C29B",
  panel: "#FFFFFF",
  line: "#EBCFA6",
  ink: "#3B2412",
  muted: "#765439",
  accent: "#C2410C",
  onAccent: "#FFFFFF",
};

function paint(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Repeatable noise, so the bricks and planks look the same on every visit. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export function useBricks(base: [number, number, number] = [196, 112, 80]) {
  const [r, g0, b] = base;
  const tex = useMemo(
    () =>
      paint(512, 512, (g) => {
        g.fillStyle = "#EAD3B3";
        g.fillRect(0, 0, 512, 512);
        for (let row = 0; row < 8; row++)
          for (let i = -1; i < 5; i++) {
            const k = 0.84 + noise(row * 9 + ((i + 4) % 4)) * 0.3;
            g.fillStyle = `rgb(${r * k},${g0 * k},${b * k})`;
            g.fillRect(i * 128 + (row % 2) * 64 + 4, row * 64 + 4, 120, 56);
          }
        for (let i = 0; i < 2600; i++) {
          g.fillStyle = `rgba(0,0,0,${noise(i) * 0.07})`;
          g.fillRect(noise(i + 0.3) * 512, noise(i + 0.7) * 512, 3, 3);
        }
      }, [8, 2.2]),
    [r, g0, b]
  );
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

export function usePlanks(rgb: [number, number, number] = [214, 158, 104]) {
  const [r, g0, b] = rgb;
  const tex = useMemo(
    () =>
      paint(1024, 512, (g) => {
        for (let p = 0; p < 4; p++) {
          const k = 0.8 + noise(p + 3) * 0.35;
          g.fillStyle = `rgb(${r * k},${g0 * k},${b * k})`;
          g.fillRect(0, p * 128, 1024, 128);
          for (let i = 0; i < 46; i++) {
            g.strokeStyle = `rgba(110,60,20,${0.06 + noise(p * 50 + i) * 0.2})`;
            g.lineWidth = 0.6 + noise(i + p) * 1.6;
            const y = p * 128 + noise(p * 31 + i * 1.7) * 128;
            g.beginPath();
            g.moveTo(0, y);
            g.bezierCurveTo(340, y + noise(i) * 12 - 6, 680, y - noise(i + 9) * 12 + 6, 1024, y);
            g.stroke();
          }
          g.fillStyle = "rgba(90,48,16,0.7)";
          g.fillRect(0, p * 128, 1024, 3);
        }
      }, [3, 1]),
    [r, g0, b]
  );
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** A hanging enamel lamp over the wall. */
function Pendant({ x, power }: { x: number; power: number }) {
  return (
    <group position={[x, 3.3, -1.55]}>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 2.4, 6]} />
        <Matte color="#0d0b09" />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.12, 0.55, 0.34, 40, 1, true]} />
        <meshStandardMaterial color="#2F7A6B" metalness={0.3} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.13, 20, 16]} />
        <meshBasicMaterial color="#FFE3B0" toneMapped={false} />
      </mesh>
      <Halo position={[0, -0.05, 0.1]} size={2.4} color="#FFB45C" power={0.3 + 0.3 * power} />
      <pointLight position={[0, -0.3, 0.3]} intensity={4 * power} distance={7} decay={1.7} color="#FFC27A" />
    </group>
  );
}

/** The bench lamp, above and in front of the work; it carries the shadows. */
function KeyLight({ x, power, shadow }: { x: number; power: number; shadow?: boolean }) {
  const aim = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(x * 0.4, 0.9, 0);
    return o;
  }, [x]);
  return (
    <>
      <primitive object={aim} />
      <spotLight position={[x, 5.2, 4.6]} target={aim} angle={0.62} penumbra={0.85} intensity={42 * power} distance={16} decay={1.7} color="#FFDDB0" castShadow={shadow} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0005} />
    </>
  );
}

function Spool({ position, color }: { position: V3; color: string }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.3, 28]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.45} />
      </mesh>
      {[-0.17, 0.17].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 28]} />
          <Matte color="#2c241d" />
        </mesh>
      ))}
    </group>
  );
}

/** Bench top at y = 0, brick wall behind, two lamps above. */
export function Workshop({ fov = 38, lamp = 1, shelf = true, bare = false, children }: { fov?: number; lamp?: number; shelf?: boolean; /** Only the light and air, no room. */ bare?: boolean; children: React.ReactNode }) {
  const bricks = useBricks();
  const planks = usePlanks();
  const air = (
    <>
      <FitCamera fov={fov} />
      <RoomEnv intensity={0.75} />
      <ambientLight intensity={0.7} color="#FFF1DE" />
      <directionalLight position={[-5, 4, 6]} intensity={0.5} color="#FFFFFF" />
    </>
  );
  if (bare)
    return (
      <>
        {air}
        {children}
      </>
    );
  return (
    <>
      {air}
      <Pendant x={-3.7} power={lamp} />
      <Pendant x={3.7} power={lamp} />
      <KeyLight x={-2.6} power={lamp} shadow />
      <KeyLight x={2.6} power={lamp * 0.6} />
      <mesh position={[0, 2, -2.4]} receiveShadow>
        <planeGeometry args={[36, 9]} />
        <meshStandardMaterial map={bricks} roughness={0.95} />
      </mesh>
      <RoundedBox args={[16, 0.3, 3.6]} radius={0.05} position={[0, -0.15, 0]} receiveShadow castShadow>
        <meshPhysicalMaterial map={planks} roughness={0.55} clearcoat={0.25} clearcoatRoughness={0.5} />
      </RoundedBox>
      {[-7, 7].map((x) => (
        <mesh key={x} position={[x, -1.6, 0]}>
          <boxGeometry args={[0.3, 2.7, 3.2]} />
          <Matte color="#A66F3F" />
        </mesh>
      ))}
      {shelf && (
        <group position={[0, 2.75, -2.1]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[5.4, 0.08, 0.5]} />
            <Matte color="#B57B48" />
          </mesh>
          {[[-2.3, "#E07A35"], [-1.65, "#D9402F"], [1.7, "#3F7FE8"], [2.35, "#E07A35"]].map(([x, c]) => (
            <Spool key={x} position={[x as number, 0.32, 0]} color={c as string} />
          ))}
        </group>
      )}
      {children}
    </>
  );
}

/** A brass post with a small ball top, for holding things over the bench. */
export function Post({ position, height, radius = 0.04 }: { position: V3; height: number; radius?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.24, 0.07, 28]} />
        <Metal color="#B98A3A" />
      </mesh>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, height, 16]} />
        <Metal color="#C99A3E" />
      </mesh>
    </group>
  );
}
