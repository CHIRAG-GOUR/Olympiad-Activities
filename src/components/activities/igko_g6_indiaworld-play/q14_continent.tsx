"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Compass, Globe2, Flag as FlagIcon } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import { Label3D } from "../imo6a-play/three";
import { Investigation, Lab3D, Panel, AnswerStation, Reading, Studio, useInvestigation } from "../igko_g6_scitech-play/kit";
import { Floor, Matte, Plastic, Wood } from "../igko_g6_scitech-play/models";
import { FlatMap, llToMap, type MapFrame } from "./geo";
import { BriefingTable, IW_BADGE } from "./iwkit";
import { CONTINENTS, LANDMARKS, continentInitial, evaluateContinent, type Continent, type ContinentWorld } from "./logic";

/**
 * Q14 · Continents expedition globe.
 * Explore global geography and plant the expedition flag on the continent
 * historically referred to by the 19th-century geographical moniker in the question.
 */

const TABLE_Y = 0.78;
const FRAME: MapFrame = { lon: [-80, 140], lat: [-40, 65], width: 3.6, y: TABLE_Y + 0.045 };

const CONTINENT_CENTRES: Record<Continent, [number, number]> = {
  asia: [85, 38],
  africa: [22, 6],
  southAmerica: [-58, -14],
  europe: [18, 52],
};

const CONTINENT_IDS = Object.keys(CONTINENTS) as Continent[];

function FlagPole({ position, label }: { position: [number, number, number]; label: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!g.current) return;
    g.current.scale.y = THREE.MathUtils.lerp(g.current.scale.y, 1, 0.1);
  });
  return (
    <group ref={g} position={position} scale={[1, 0.001, 1]}>
      {/* Pole */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.014, 0.44, 16]} />
        <meshPhysicalMaterial color="#E2E8F0" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Pennant Flag */}
      <mesh position={[0.09, 0.36, 0]} castShadow>
        <boxGeometry args={[0.18, 0.12, 0.008]} />
        <Plastic color="#EA580C" />
      </mesh>
      <Label3D
        text={label}
        position={[0, 0.48, 0]}
        size={[0.5, 0.1]}
        billboard
        style={{ bg: "#FFF7ED", fg: "#9A3412", border: "#FDBA74", scale: 0.45, weight: 800 }}
      />
    </group>
  );
}

export function IgkoQ14Continent(props: ActivityComponentProps) {
  const play = useInvestigation<ContinentWorld>(props, continentInitial, evaluateContinent);
  const { world, readOnly } = play;
  const ro = !!readOnly;

  const plantFlag = (c: Continent) => {
    if (ro) return;
    play.patch({ flag: world.flag === c ? null : c });
  };

  const exploreLandmark = (name: string) => {
    if (!world.visited.includes(name)) {
      play.patch({ visited: [...world.visited, name] });
    }
  };

  return (
    <Investigation
      play={play}
      question={props.question}
      badge={IW_BADGE}
      title="Global Continents Expedition"
      mission="Explore geographical landmarks on the globe, then plant the expedition flag on the continent named in the question."
      icon={Globe2}
      live={
        <>
          <Reading
            label="Flag Planted On"
            value={world.flag ? CONTINENTS[world.flag].name : "No flag planted"}
            tone={world.flag ? "teal" : "amber"}
          />
          <Reading label="Landmarks Explored" value={`${world.visited.length} / ${LANDMARKS.length}`} tone="teal" />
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

            {CONTINENT_IDS.map((id) => {
              const coords = CONTINENT_CENTRES[id];
              const [x, y, z] = llToMap(coords, FRAME);
              const isFlagged = world.flag === id;
              return (
                <group
                  key={id}
                  position={[x, y, z]}
                  onClick={(e) => {
                    if (ro) return;
                    e.stopPropagation();
                    plantFlag(id);
                  }}
                >
                  <mesh position={[0, 0.005, 0]} receiveShadow>
                    <cylinderGeometry args={[0.2, 0.22, 0.01, 32]} />
                    <meshPhysicalMaterial
                      color={isFlagged ? "#FFEDD5" : "#FFFFFF"}
                      roughness={0.4}
                      transparent
                      opacity={0.8}
                    />
                  </mesh>
                  <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.18, 0.2, 32]} />
                    <meshBasicMaterial color={isFlagged ? "#EA580C" : "#94A3B8"} />
                  </mesh>
                  <Label3D
                    text={CONTINENTS[id].name}
                    position={[0, 0.02, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                    size={[0.42, 0.09]}
                    style={{ bg: null, fg: isFlagged ? "#9A3412" : "#334155", scale: 0.42, weight: 700 }}
                  />
                  {isFlagged && <FlagPole position={[0, 0, 0]} label={CONTINENTS[id].name} />}
                </group>
              );
            })}
          </group>
        </Lab3D>

        <div className="space-y-3">
          <Panel title="Expedition Navigator">
            <p className="text-xs text-slate-600 mb-2 leading-relaxed">
              Plant the expedition flag on the continent you wish to select:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CONTINENT_IDS.map((id) => {
                const c = CONTINENTS[id];
                const active = world.flag === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={ro}
                    onClick={() => plantFlag(id)}
                    className={`p-2.5 rounded-xl border-2 text-left transition-all ${
                      active
                        ? "bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-amber-950 font-bold"
                        : "bg-white border-slate-200 hover:border-amber-400 text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black">
                      <FlagIcon className={`w-3.5 h-3.5 ${active ? "text-amber-600" : "text-slate-400"}`} />
                      <span>{c.name}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-200 mt-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Field Landmarks:
              </span>
              <div className="flex flex-wrap gap-1">
                {LANDMARKS.map((lm) => (
                  <button
                    key={lm.name}
                    type="button"
                    onClick={() => exploreLandmark(lm.name)}
                    className={`text-[10px] px-2 py-0.5 rounded-md border font-bold transition-colors ${
                      world.visited.includes(lm.name)
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {lm.name}
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          <AnswerStation title="Expedition Flag" hint="Plant the expedition flag on the target continent.">
            <div className="text-xs font-bold text-slate-700">
              {world.flag ? `Selected: ${CONTINENTS[world.flag].name}` : "No flag planted — select a continent above."}
            </div>
          </AnswerStation>
        </div>
      </div>
    </Investigation>
  );
}
