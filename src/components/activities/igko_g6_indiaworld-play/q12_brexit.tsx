"use client";

import React from "react";
import { History, Milestone, Landmark, Globe } from "lucide-react";
import type { ActivityComponentProps } from "../kit/types";
import { Label3D } from "../imo6a-play/three";
import { Investigation, Lab3D, Panel, AnswerStation, Reading, Studio, useInvestigation } from "../igko_g6_scitech-play/kit";
import { Floor, Matte, Plastic, Wood } from "../igko_g6_scitech-play/models";
import { BriefingTable, IW_BADGE } from "./iwkit";
import { BODIES, BREXIT_EVENTS, brexitInitial, evaluateBrexit, type Body, type BrexitWorld } from "./logic";

/**
 * Q12 · Brexit timeline and diplomatic archive.
 * Review the British referendum timeline and dock the international body block
 * from which the United Kingdom withdrew into the treaty slot.
 */

const TABLE_Y = 0.78;
const BODY_IDS = Object.keys(BODIES) as Body[];

const BODY_COLORS: Record<Body, string> = {
  nato: "#0284C7",
  wto: "#059669",
  eu: "#1D4ED8",
  g7: "#D97706",
};

export function IgkoQ12Brexit(props: ActivityComponentProps) {
  const play = useInvestigation<BrexitWorld>(props, brexitInitial, evaluateBrexit);
  const { world, readOnly } = play;
  const ro = !!readOnly;

  const dock = (b: Body) => {
    if (ro) return;
    play.patch({ docked: world.docked === b ? null : b });
  };

  return (
    <Investigation
      play={play}
      question={props.question}
      badge={IW_BADGE}
      title="Brexit Treaty Archive & Timeline"
      mission="Review the timeline of the United Kingdom's withdrawal and dock the international body into the treaty archive slot."
      icon={History}
      live={
        <>
          <Reading
            label="Body in Treaty Slot"
            value={world.docked ? BODIES[world.docked].name : "Empty slot"}
            tone={world.docked ? "teal" : "amber"}
          />
          <Reading label="Timeline Events" value={BREXIT_EVENTS.length} tone="teal" />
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
          <Floor color="#F8FAFC" />
          <BriefingTable size={[3.8, 2.8]} height={TABLE_Y} />

          {/* Timeline Track on the Table */}
          <group position={[0, TABLE_Y + 0.03, -0.4]}>
            <mesh position={[0, 0, 0]} receiveShadow>
              <boxGeometry args={[3.2, 0.02, 0.16]} />
              <Matte color="#334155" />
            </mesh>
            {BREXIT_EVENTS.map((ev, i) => (
              <group key={ev.year} position={[-1.0 + i * 1.0, 0.02, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.08, 0.08, 0.03, 24]} />
                  <Plastic color="#F59E0B" />
                </mesh>
                <Label3D
                  text={`${ev.year}`}
                  position={[0, 0.15, 0]}
                  size={[0.42, 0.1]}
                  billboard
                  style={{ bg: "#FFFFFF", fg: "#1E293B", border: "#CBD5E1", scale: 0.45, weight: 800 }}
                />
              </group>
            ))}
          </group>

          {/* Docking Bay */}
          <group position={[0, TABLE_Y + 0.03, 0.2]}>
            <mesh position={[0, 0, 0]} receiveShadow>
              <boxGeometry args={[1.3, 0.02, 0.5]} />
              <Wood color="#475569" />
            </mesh>
            <Label3D
              text="WITHDRAWAL TREATY DOCK"
              position={[0, 0.02, -0.28]}
              rotation={[-Math.PI / 2, 0, 0]}
              size={[1.1, 0.1]}
              style={{ bg: null, fg: "#64748B", scale: 0.4, weight: 800 }}
            />
          </group>

          {/* Organisation Blocks */}
          <group position={[0, TABLE_Y + 0.04, 0.85]}>
            {BODY_IDS.map((id, i) => {
              const b = BODIES[id];
              const isDocked = world.docked === id;
              const posX = -1.2 + i * 0.8;
              return (
                <group
                  key={id}
                  position={isDocked ? [0, 0.02, -0.65] : [posX, 0, 0]}
                  onClick={(e) => {
                    if (ro) return;
                    e.stopPropagation();
                    dock(id);
                  }}
                >
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[0.62, 0.07, 0.34]} />
                    <Plastic color={BODY_COLORS[id]} />
                  </mesh>
                  <Label3D
                    text={b.name}
                    position={[0, 0.04, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                    size={[0.55, 0.12]}
                    style={{ bg: null, fg: "#FFFFFF", scale: 0.5, weight: 800 }}
                  />
                </group>
              );
            })}
          </group>
        </Lab3D>

        <div className="space-y-3">
          <Panel title="Referendum Archive">
            <div className="space-y-2">
              {BREXIT_EVENTS.map((ev) => (
                <div key={ev.year} className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <span className="font-mono font-black text-amber-700 mr-2">{ev.year}</span>
                  <span className="font-semibold text-slate-800">{ev.text}</span>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <span className="text-[11px] font-bold text-slate-600 block mb-1.5">
                Select organisation block to dock:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {BODY_IDS.map((id) => {
                  const b = BODIES[id];
                  const active = world.docked === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={ro}
                      onClick={() => dock(id)}
                      className={`p-2 rounded-xl border-2 text-left transition-all ${
                        active
                          ? "bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-amber-950 font-bold"
                          : "bg-white border-slate-200 hover:border-blue-400 text-slate-800"
                      }`}
                    >
                      <div className="font-black text-xs">{b.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{b.full}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Panel>

          <AnswerStation title="EU Treaty Dock" hint="Dock the organisation the UK withdrew from into the treaty slot.">
            <div className="text-xs font-bold text-slate-700">
              {world.docked ? `Selected: ${BODIES[world.docked].full}` : "Slot empty — tap an organisation above."}
            </div>
          </AnswerStation>
        </div>
      </div>
    </Investigation>
  );
}
