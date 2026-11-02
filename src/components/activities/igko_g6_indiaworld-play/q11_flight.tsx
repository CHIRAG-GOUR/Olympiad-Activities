"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Plane, Navigation, Building2 } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import { Label3D } from "../imo6a-play/three";
import { Investigation, Lab3D, Panel, AnswerStation, Chip, Reading, Studio, useInvestigation } from "../igko_g6_scitech-play/kit";
import { Floor, Matte, Metal, Plastic, Glow } from "../igko_g6_scitech-play/models";
import { FlatMap, llToMap, type MapFrame } from "./geo";
import { BriefingTable, IW_BADGE } from "./iwkit";
import { AIRPORTS, flightInitial, evaluateFlight, type Airport, type FlightWorld } from "./logic";

/**
 * Q11 · World headquarters flight control.
 * Fly the aircraft across the world map and land at the city where the
 * International Court of Justice (ICJ) has its headquarters.
 */

const TABLE_Y = 0.78;
const FRAME: MapFrame = { lon: [-85, 45], lat: [25, 60], width: 3.6, y: TABLE_Y + 0.045 };

const AIRPORT_COORDS: Record<Airport, [number, number]> = {
  newyork: [-74.0, 40.7],
  geneva: [6.1, 46.2],
  hague: [4.3, 52.1],
  paris: [2.3, 48.8],
};

const AIRPORT_LIST = Object.keys(AIRPORTS) as Airport[];

function PlaneModel({ target }: { target: [number, number, number] }) {
  const meshRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.position.lerp(new THREE.Vector3(target[0], target[1] + 0.12, target[2]), 0.08);
  });
  return (
    <group ref={meshRef} position={[0, TABLE_Y + 0.4, 0]}>
      {/* Fuselage */}
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.03, 0.28, 16]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
      </mesh>
      {/* Wings */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.36, 0.008, 0.08]} />
        <Plastic color="#2563EB" />
      </mesh>
      {/* Tail fin */}
      <mesh position={[0, 0.05, 0.1]}>
        <boxGeometry args={[0.008, 0.08, 0.05]} />
        <Plastic color="#DC2626" />
      </mesh>
    </group>
  );
}

function RunwayPad({
  id,
  chosen,
  onClick,
}: {
  id: Airport;
  chosen: boolean;
  onClick?: () => void;
}) {
  const ap = AIRPORTS[id];
  const [x, y, z] = llToMap(AIRPORT_COORDS[id], FRAME);
  return (
    <group
      position={[x, y, z]}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.005, 0]} receiveShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.01, 32]} />
        <meshPhysicalMaterial
          color={chosen ? "#FEF08A" : "#FFFFFF"}
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.14, 0.155, 32]} />
        <meshBasicMaterial color={chosen ? "#CA8A04" : "#3B82F6"} />
      </mesh>
      <Label3D
        text={`${ap.city}`}
        position={[0, 0.16, 0]}
        size={[0.55, 0.11]}
        billboard
        style={{
          bg: chosen ? "#FEF9C3" : "#FFFFFF",
          fg: chosen ? "#854D0E" : "#1E3A8A",
          border: chosen ? "#FACC15" : "#93C5FD",
          scale: 0.42,
          weight: 700,
        }}
      />
    </group>
  );
}

export function IgkoQ11Flight(props: ActivityComponentProps) {
  const play = useInvestigation<FlightWorld>(props, flightInitial, evaluateFlight);
  const { world, readOnly } = play;
  const ro = !!readOnly;

  const land = (ap: Airport) => {
    if (ro) return;
    play.patch({ landed: ap, flights: world.flights + 1 });
  };

  const activeTarget: [number, number, number] = world.landed
    ? llToMap(AIRPORT_COORDS[world.landed], FRAME)
    : [0, TABLE_Y, 0];

  return (
    <Investigation
      play={play}
      question={props.question}
      badge={IW_BADGE}
      title="International Court Flight Terminal"
      mission="Fly the diplomatic aircraft and land at the city where the International Court of Justice (ICJ) has its headquarters."
      icon={Plane}
      live={
        <>
          <Reading
            label="Landed Destination"
            value={world.landed ? `${AIRPORTS[world.landed].city}, ${AIRPORTS[world.landed].country}` : "In Flight…"}
            tone={world.landed ? "teal" : "amber"}
          />
          <Reading label="Flight Operations" value={world.flights} tone="teal" />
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
            <PlaneModel target={activeTarget} />
            {AIRPORT_LIST.map((id) => (
              <RunwayPad
                key={id}
                id={id}
                chosen={world.landed === id}
                onClick={() => land(id)}
              />
            ))}
          </group>
        </Lab3D>

        <div className="space-y-3">
          <Panel title="Radar Navigation Console">
            <p className="text-xs text-slate-600 leading-relaxed">
              Select an airport destination to guide the diplomatic flight to the principal judicial organ of the United Nations.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              {AIRPORT_LIST.map((id) => {
                const a = AIRPORTS[id];
                const active = world.landed === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={ro}
                    onClick={() => land(id)}
                    className={`p-2.5 rounded-xl border-2 text-left transition-all ${
                      active
                        ? "bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-amber-950 shadow-sm"
                        : "bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black">
                      <Building2 className={`w-3.5 h-3.5 ${active ? "text-amber-600" : "text-blue-600"}`} />
                      <span>{a.city}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold mt-0.5">{a.country}</div>
                  </button>
                );
              })}
            </div>
          </Panel>

          <AnswerStation
            title="Diplomatic destination"
            hint="Land the aircraft at the city where the International Court of Justice has its seat."
          >
            <div className="text-xs font-bold text-slate-700">
              {world.landed ? `Landed: ${AIRPORTS[world.landed].city}, ${AIRPORTS[world.landed].country}` : "Aircraft in flight — choose a destination airport above."}
            </div>
          </AnswerStation>
        </div>
      </div>
    </Investigation>
  );
}
