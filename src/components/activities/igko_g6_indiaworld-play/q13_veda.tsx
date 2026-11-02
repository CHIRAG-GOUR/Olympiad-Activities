"use client";

import React from "react";
import { Music, BookOpen, Scroll, Sparkles } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import { Label3D } from "../imo6a-play/three";
import { Investigation, Lab3D, Panel, AnswerStation, Reading, Studio, useInvestigation } from "../igko_g6_scitech-play/kit";
import { Floor, Matte, Plastic, Wood } from "../igko_g6_scitech-play/models";
import { BriefingTable, IW_BADGE } from "./iwkit";
import { VEDAS, vedaInitial, evaluateVeda, type Veda, type VedaWorld } from "./logic";

/**
 * Q13 · Vedic music studio & manuscript archive.
 * Inspect ancient manuscripts (hymns, sacrificial formulas, musical chants)
 * and place the Veda dedicated to music and melodious chanting on the music stand.
 */

const TABLE_Y = 0.78;
const VEDA_IDS = Object.keys(VEDAS) as Veda[];

export function IgkoQ13Veda(props: ActivityComponentProps) {
  const play = useInvestigation<VedaWorld>(props, vedaInitial, evaluateVeda);
  const { world, readOnly } = play;
  const ro = !!readOnly;

  const inspect = (v: Veda) => {
    if (!world.inspected.includes(v)) {
      play.patch({ inspected: [...world.inspected, v] });
    }
  };

  const place = (v: Veda) => {
    if (ro) return;
    inspect(v);
    play.patch({ onStand: world.onStand === v ? null : v });
  };

  return (
    <Investigation
      play={play}
      question={props.question}
      badge={IW_BADGE}
      title="Vedic Manuscript Music Studio"
      mission="Inspect the four ancient manuscripts and place the Veda that is specifically related to music and chants on the ceremonial music stand."
      icon={Music}
      live={
        <>
          <Reading
            label="Manuscript on Music Stand"
            value={world.onStand ? VEDAS[world.onStand].name : "Music stand empty"}
            tone={world.onStand ? "teal" : "amber"}
          />
          <Reading label="Manuscripts Inspected" value={`${world.inspected.length} / 4`} tone="teal" />
        </>
      }
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Lab3D
          camera={{ position: [0, 3.2, 3.2], fov: 42 }}
          readOnly={readOnly}
          orbit={{ target: [0, TABLE_Y, 0], minDistance: 2, maxDistance: 7, maxPolarAngle: 1.35 }}
        >
          <Studio shadowScale={10} shadowOpacity={0.35} />
          <Floor color="#FAF5EE" />
          <BriefingTable size={[3.8, 2.8]} height={TABLE_Y} />

          {/* Central Rosewood Music Stand */}
          <group position={[0, TABLE_Y + 0.02, -0.3]}>
            {/* Stand Base */}
            <mesh position={[0, 0, 0]} receiveShadow>
              <cylinderGeometry args={[0.24, 0.28, 0.04, 32]} />
              <Wood color="#451A03" />
            </mesh>
            {/* Pole */}
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.03, 0.03, 0.54, 16]} />
              <Wood color="#78350F" />
            </mesh>
            {/* Slanted Rest */}
            <group position={[0, 0.56, 0]} rotation={[0.45, 0, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.9, 0.55, 0.03]} />
                <Wood color="#92400E" />
              </mesh>
              <mesh position={[0, -0.26, 0.04]} castShadow>
                <boxGeometry args={[0.9, 0.04, 0.06]} />
                <Wood color="#78350F" />
              </mesh>
              {world.onStand && (
                <group position={[0, 0, 0.04]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.74, 0.44, 0.025]} />
                    <Matte color="#FEF3C7" roughness={0.9} />
                  </mesh>
                  <Label3D
                    text={VEDAS[world.onStand].name}
                    position={[0, 0.08, 0.02]}
                    size={[0.62, 0.12]}
                    style={{ bg: null, fg: "#92400E", scale: 0.5, weight: 800 }}
                  />
                  <Label3D
                    text="♬ Swara & Musical Melodies ♬"
                    position={[0, -0.08, 0.02]}
                    size={[0.62, 0.09]}
                    style={{ bg: null, fg: "#B45309", scale: 0.38, weight: 600 }}
                  />
                </group>
              )}
            </group>
          </group>

          {/* Manuscripts on Table */}
          <group position={[0, TABLE_Y + 0.04, 0.8]}>
            {VEDA_IDS.map((id, i) => {
              const v = VEDAS[id];
              const onStand = world.onStand === id;
              const posX = -1.2 + i * 0.8;
              return (
                <group
                  key={id}
                  position={onStand ? [0, 0.55, -1.05] : [posX, 0, 0]}
                  onClick={(e) => {
                    if (ro) return;
                    e.stopPropagation();
                    place(id);
                  }}
                >
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[0.64, 0.04, 0.38]} />
                    <Matte color="#FDE68A" roughness={0.9} />
                  </mesh>
                  <mesh position={[0, 0.025, 0]}>
                    <boxGeometry args={[0.08, 0.005, 0.38]} />
                    <Plastic color="#DC2626" />
                  </mesh>
                  <Label3D
                    text={v.name}
                    position={[0, 0.03, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                    size={[0.55, 0.1]}
                    style={{ bg: null, fg: "#78350F", scale: 0.45, weight: 700 }}
                  />
                </group>
              );
            })}
          </group>
        </Lab3D>

        <div className="space-y-3">
          <Panel title="Manuscript Description & Notations">
            <p className="text-xs text-slate-600 mb-2">
              Ancient Sanskrit texts were memorised and chanted using special pitch and melodic accents (swaras).
            </p>
            <div className="space-y-1.5">
              {VEDA_IDS.map((id) => {
                const v = VEDAS[id];
                const active = world.onStand === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={ro}
                    onClick={() => place(id)}
                    className={`w-full p-2.5 rounded-xl border-2 text-left transition-all flex items-start justify-between gap-2 ${
                      active
                        ? "bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-amber-950 font-bold"
                        : "bg-white border-slate-200 hover:border-amber-400 text-slate-800"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-black text-xs">
                        <Scroll className={`w-3.5 h-3.5 ${active ? "text-amber-600" : "text-slate-500"}`} />
                        <span>{v.name}</span>
                      </div>
                      <div className="text-[10.5px] text-slate-500 font-semibold mt-0.5">{v.look}</div>
                    </div>
                    {active && <span className="text-[10px] bg-amber-500 text-white font-bold px-1.5 py-0.5 rounded">Placed</span>}
                  </button>
                );
              })}
            </div>
          </Panel>

          <AnswerStation title="Music Stand" hint="Place the manuscript related to music on the music stand.">
            <div className="text-xs font-bold text-slate-700">
              {world.onStand ? `Selected: ${VEDAS[world.onStand].name}` : "Stand empty — choose a manuscript above."}
            </div>
          </AnswerStation>
        </div>
      </div>
    </Investigation>
  );
}
