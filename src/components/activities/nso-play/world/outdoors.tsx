"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Tree } from "../../ieo_g6_seta-play/props3D";
import { FitCamera, Label3D, Matte, RoomEnv, type V3 } from "./parts";

const HILLS = [[-15, 7, 3.4], [-3, 11, 2.6], [11, 9, 3.6], [22, 8, 3]] as const;
const TREES = [[-9.5, -7, 1.5], [-7.4, -8.5, 1.2], [-4.6, -9, 1.35], [4.9, -8.8, 1.3], [7.6, -7.6, 1.6], [10, -8.4, 1.3], [-12.5, -8, 1.4], [13, -7, 1.5]] as const;

/** Open-air ground, sky and sun for outdoor worlds. The ground is y = 0; the work happens near z = 0. */
export function Outdoors({
  fov = 22,
  aspect = 2.75,
  sky = ["#7CC4EE", "#E8F6FD"],
  grass = "#8CC66B",
  hills = ["#9CCB86", "#86BD78", "#B4D79B"],
  crowns = ["#5FAE57", "#74BD5E", "#4FA060"],
  trees = true,
  clouds = true,
  children,
}: {
  fov?: number;
  aspect?: number;
  /** High sky, then sky at the horizon. */
  sky?: [string, string];
  grass?: string;
  hills?: [string, string, string];
  crowns?: [string, string, string];
  trees?: boolean;
  clouds?: boolean;
  children: React.ReactNode;
}) {
  const [top, low] = sky;
  const dome = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createLinearGradient(0, 40, 0, 135);
    r.addColorStop(0, top);
    r.addColorStop(1, low);
    g.fillStyle = r;
    g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [top, low]);
  useEffect(() => () => dome.dispose(), [dome]);
  return (
    <>
      <FitCamera fov={fov} aspect={aspect} />
      <RoomEnv intensity={0.5} warm="#FFF3D6" cool="#E4F2FF" room="#CFE6F2" />
      <mesh>
        <sphereGeometry args={[60, 24, 24]} />
        <meshBasicMaterial map={dome} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <hemisphereLight args={["#EAF6FF", "#A9CF8E", 1.1]} />
      <directionalLight
        position={[-5, 9, 7]}
        intensity={1.9}
        color="#FFF4DE"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={8}
        shadow-camera-bottom={-6}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[42, 48]} />
        <meshStandardMaterial color={grass} roughness={1} />
      </mesh>
      {HILLS.map(([x, r, h], i) => (
        <mesh key={x} position={[x, -0.3, -19]} scale={[r, h, 4]}>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color={hills[i % 3]} roughness={1} />
        </mesh>
      ))}
      {trees && TREES.map(([x, z, s], i) => <Tree key={x} p={[x, 0, z]} scale={s} crown={crowns[i % 3]} />)}
      {clouds && (
        <>
          <Cloud position={[-6, 4.9, -14]} scale={1} />
          <Cloud position={[6.4, 5.2, -15]} scale={1.2} />
        </>
      )}
      {children}
    </>
  );
}

function Cloud({ position, scale }: { position: V3; scale: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.08 + position[0]) * 1.5;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      {[[0, 0, 0.6], [0.6, -0.1, 0.44], [-0.6, -0.12, 0.42], [0.24, 0.22, 0.42]].map(([x, y, r]) => (
        <mesh key={x} position={[x, y, 0]}>
          <sphereGeometry args={[r, 20, 16]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.55} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/** A painted sign on a stick. */
export function Sign({ text, position, size = [0.8, 0.36], height = 0.32, color = "#FFFFFF", ink = "#1C3322" }: { text: string; position: V3; size?: [number, number]; height?: number; color?: string; ink?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, -0.02]} castShadow>
        <cylinderGeometry args={[0.025, 0.03, height, 10]} />
        <Matte color="#8A5A34" />
      </mesh>
      <mesh position={[0, height, 0]} castShadow>
        <boxGeometry args={[size[0], size[1], 0.05]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.8} />
      </mesh>
      <Label3D text={text} position={[0, height, 0.03]} size={size} style={{ bg: null, fg: ink, scale: 0.9 }} />
    </group>
  );
}

/** A lane along x: tartan, tarmac or dirt, with edge lines. */
export function Lane({ z = 0, width = 1, length = 60, color = "#D2603F", line = "#FFFFFF", dashed = false }: { z?: number; width?: number; length?: number; color?: string; line?: string; dashed?: boolean }) {
  return (
    <group position={[0, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      {[-width / 2, width / 2].map((e) => (
        <mesh key={e} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, e]}>
          <planeGeometry args={[length, 0.05]} />
          <meshBasicMaterial color={line} />
        </mesh>
      ))}
      {dashed &&
        Array.from({ length: 30 }, (_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[i - 15, 0.012, 0]}>
            <planeGeometry args={[0.5, 0.05]} />
            <meshBasicMaterial color={line} />
          </mesh>
        ))}
    </group>
  );
}

const ARM = 0.3;
const LEG = 0.4;

function Limb({ len, r, color }: { len: number; r: number; color: string }) {
  return (
    <mesh position={[0, -len / 2, 0]} castShadow>
      <capsuleGeometry args={[r, len - r, 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  );
}

/** A runner whose stride comes from the ground covered, so the legs stop when the runner stops. `x()` is read every frame. */
export function Runner({ x, z = 0, shirt = "#E4572E", skin = "#C98F62", scale = 1, label }: { x: () => number; z?: number; shirt?: string; skin?: string; scale?: number; label?: string }) {
  const root = useRef<THREE.Group>(null);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const knees = useRef<(THREE.Group | null)[]>([]);
  const arms = useRef<(THREE.Group | null)[]>([]);
  const last = useRef<number | null>(null);
  const pace = useRef(0);
  const phase = useRef(0);
  useFrame((_, dt) => {
    const g = root.current;
    if (!g) return;
    const now = x();
    const d = last.current === null ? 0 : now - last.current;
    last.current = now;
    g.position.x = now;
    if (Math.abs(d) > 0.0002) g.rotation.y = d < 0 ? Math.PI : 0;
    phase.current += (Math.min(0.12, Math.abs(d)) / scale) * 5;
    const speed = Math.min(1, Math.abs(d) / Math.max(dt, 0.001) / 0.6);
    pace.current += (speed - pace.current) * Math.min(1, dt * 8);
    const s = Math.sin(phase.current) * pace.current;
    [1, -1].forEach((side, i) => {
      if (legs.current[i]) legs.current[i]!.rotation.z = s * side * 0.85;
      if (knees.current[i]) knees.current[i]!.rotation.z = -Math.max(0, -s * side) * 1.2;
      if (arms.current[i]) arms.current[i]!.rotation.z = -s * side * 0.9;
    });
  });
  return (
    <group ref={root} position={[0, 0, z]} scale={scale}>
      <group rotation={[0, 0, -0.06]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <capsuleGeometry args={[0.17, 0.3, 8, 18]} />
          <meshStandardMaterial color={shirt} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.83, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.06, 8, 18]} />
          <meshStandardMaterial color="#22314A" roughness={0.8} />
        </mesh>
        <mesh position={[0.02, 1.52, 0]} castShadow>
          <sphereGeometry args={[0.19, 24, 20]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
        <mesh position={[-0.02, 1.56, 0]}>
          <sphereGeometry args={[0.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#3A2416" roughness={0.9} />
        </mesh>
        {[0.07, -0.07].map((e) => (
          <mesh key={e} position={[0.2, 1.52, e]}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <meshBasicMaterial color="#22180F" />
          </mesh>
        ))}
        {[0.09, -0.09].map((dz, i) => (
          <group key={dz} ref={(g) => { legs.current[i] = g; }} position={[0, 0.84, dz]}>
            <Limb len={LEG} r={0.075} color="#22314A" />
            <group ref={(g) => { knees.current[i] = g; }} position={[0, -LEG, 0]}>
              <Limb len={LEG} r={0.06} color={skin} />
              <mesh position={[0.05, -LEG, 0]} castShadow>
                <boxGeometry args={[0.2, 0.08, 0.1]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
              </mesh>
            </group>
          </group>
        ))}
        {[0.22, -0.22].map((dz, i) => (
          <group key={dz} ref={(g) => { arms.current[i] = g; }} position={[0, 1.24, dz]}>
            <Limb len={ARM} r={0.055} color={shirt} />
            <group position={[0, -ARM, 0]} rotation={[0, 0, 1.1]}>
              <Limb len={ARM * 0.9} r={0.048} color={skin} />
            </group>
          </group>
        ))}
      </group>
      {label && <Label3D text={label} position={[0, 2.05, 0]} size={[0.42, 0.42]} billboard style={{ bg: shirt, fg: "#FFFFFF", scale: 0.8, radius: 0.5 }} />}
    </group>
  );
}
