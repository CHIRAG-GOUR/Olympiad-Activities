"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CloudLightning, Wind, AlertTriangle, Radio } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import { Label3D } from "../imo6a-play/three";
import { Investigation, Lab3D, Panel, AnswerStation, Reading, Studio, useInvestigation } from "../igko_g6_scitech-play/kit";
import { Floor, Matte, Plastic, Metal, Glow } from "../igko_g6_scitech-play/models";
import { FlatMap, llToMap, type MapFrame } from "./geo";
import { BriefingTable, IW_BADGE } from "./iwkit";
import { WARNING_REGIONS, cycloneInitial, evaluateCyclone, spinFor, type Region, type CycloneWorld } from "./logic";

/**
 * Q15 · Cyclone tracker & meteorological warning station.
 * Study global tropical storms, observe the Coriolis effect (clockwise spin in
 * Southern Hemisphere vs anticlockwise in Northern), and transmit the
 * "Willy-willy" meteorological alert to the correct coastal region.
 */

const TABLE_Y = 0.78;
const FRAME: MapFrame = { lon: [-130, 160], lat: [-45, 55], width: 3.6, y: TABLE_Y + 0.045 };

const REGION_IDS = Object.keys(WARNING_REGIONS) as Region[];

function CycloneVortex({ position, spin }: { position: [number, number, number]; spin: "clockwise" | "anticlockwise" }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!g.current) return;
    const dir = spin === "clockwise" ? -1 : 1;
    g.current.rotation.y += delta * 2.5 * dir;
  });
  return (
    <group ref={g} position={position}>
      {/* Spiral cloud bands */}
      {[0.14, 0.22, 0.3].map((r, i) => (
        <mesh key={i} position={[0, 0.02 + i * 0.01, 0]} rotation={[-Math.PI / 2, 0, (i * Math.PI) / 3]}>
          <ringGeometry args={[r * 0.6, r, 32, 1, 0, Math.PI * 1.5]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.75 - i * 0.15} />
        </mesh>
      ))}
      {/* Eye of storm */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.01, 16]} />
        <meshBasicMaterial color="#0284C7" />
      </mesh>
    </group>
  );
}

export function IgkoQ15Cyclone(props: ActivityComponentProps) {
  const play = useInvestigation<CycloneWorld>(props, cycloneInitial, evaluateCyclone);
  const { world, readOnly } = play;
  const ro = !!readOnly;

  const warn = (r: Region) => {
    if (ro) return;
    const target = WARNING_REGIONS[r];
    play.patch({ warned: world.warned === r ? null : r, lat: target.lat, lon: target.lon });
  };

  const activeRegion = world.warned ? WARNING_REGIONS[world.warned] : null;
  const vortexPos: [number, number, number] = activeRegion
    ? llToMap([activeRegion.lon, activeRegion.lat], FRAME)
    : [0, TABLE_Y + 0.02, 0];

  return (
    <Investigation
      play={play}
      question={props.question}
      badge={IW_BADGE}
      title="Global Cyclone & Meteorological Radar"
      mission="Study how tropical revolving storms are named across the world, then issue the official Willy-willy cyclone warning for one region."
      icon={CloudLightning}
      live={
        <>
          <Reading
            label="Warning Issued For"
            value={world.warned ? WARNING_REGIONS[world.warned].name : "Monitoring radar…"}
            tone={world.warned ? "teal" : "amber"}
          />
          <Reading
            label="Vortex Spin"
            value={world.lat < 0 ? "Clockwise (Southern)" : "Anticlockwise (Northern)"}
            tone="teal"
          />
        </>
      }
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Lab3D
          camera={{ position: [0, 3.4, 3.2], fov: 42 }}
          readOnly={readOnly}
          orbit={{ target: [0, TABLE_Y, 0], minDistance: 2, maxDistance: 7, maxPolarAngle: 1.35 }}
        >
          <Studio shadowScale={10} shadowOpacity={0.35} />
          <Floor color="#F1F5F9" />
          <BriefingTable size={[3.8, 2.8]} height={TABLE_Y} />

          <group position={[0, 0, -0.2]}>
            <FlatMap frame={FRAME} />

            {/* Radar Tracking Stations */}
            {REGION_IDS.map((id) => {
              const reg = WARNING_REGIONS[id];
              const [x, y, z] = llToMap([reg.lon, reg.lat], FRAME);
              const isWarned = world.warned === id;
              return (
                <group
                  key={id}
                  position={[x, y, z]}
                  onClick={(e) => {
                    if (ro) return;
                    e.stopPropagation();
                    warn(id);
                  }}
                >
                  <mesh position={[0, 0.005, 0]} receiveShadow>
                    <cylinderGeometry args={[0.16, 0.18, 0.01, 32]} />
                    <meshPhysicalMaterial
                      color={isWarned ? "#FEE2E2" : "#FFFFFF"}
                      roughness={0.4}
                      transparent
                      opacity={0.8}
                    />
                  </mesh>
                  <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.15, 0.17, 32]} />
                    <meshBasicMaterial color={isWarned ? "#DC2626" : "#3B82F6"} />
                  </mesh>
                  <Label3D
                    text={reg.name}
                    position={[0, 0.16, 0]}
                    size={[0.48, 0.1]}
                    billboard
                    style={{
                      bg: isWarned ? "#FEF2F2" : "#FFFFFF",
                      fg: isWarned ? "#991B1B" : "#1E3A8A",
                      border: isWarned ? "#FCA5A5" : "#93C5FD",
                      scale: 0.42,
                      weight: 700,
                    }}
                  />
                </group>
              );
            })}

            {/* Active Storm Vortex */}
            {world.warned && (
              <CycloneVortex position={vortexPos} spin={spinFor(world.lat)} />
            )}
          </group>
        </Lab3D>

        <div className="space-y-3">
          <Panel title="Meteorological Alert Transmitter">
            <p className="text-xs text-slate-600 mb-2 leading-relaxed">
              Tropical storms carry different traditional regional names:
              <br />• <strong>Hurricane</strong> — North Atlantic & NE Pacific (USA)
              <br />• <strong>Typhoon</strong> — NW Pacific (China & Japan)
              <br />• <strong>Cyclone</strong> — Indian Ocean (India)
              <br />• <strong>Willy-Willy</strong> — Western & NW tropical coast
            </p>

            <span className="text-[11px] font-bold text-slate-600 block mb-1.5">
              Select region to issue the Willy-willy warning:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {REGION_IDS.map((id) => {
                const reg = WARNING_REGIONS[id];
                const active = world.warned === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={ro}
                    onClick={() => warn(id)}
                    className={`p-2.5 rounded-xl border-2 text-left transition-all ${
                      active
                        ? "bg-rose-50 border-rose-500 ring-2 ring-rose-300 text-rose-950 font-bold"
                        : "bg-white border-slate-200 hover:border-blue-400 text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black">
                      <Wind className={`w-3.5 h-3.5 ${active ? "text-rose-600" : "text-blue-500"}`} />
                      <span>{reg.name}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Panel>

          <AnswerStation title="Meteorological Alert" hint="Issue the Willy-willy meteorological alert for the target region.">
            <div className="text-xs font-bold text-slate-700">
              {world.warned ? `Selected: ${WARNING_REGIONS[world.warned].name}` : "No alert issued — broadcast to a region above."}
            </div>
          </AnswerStation>
        </div>
      </div>
    </Investigation>
  );
}
