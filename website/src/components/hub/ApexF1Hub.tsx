"use client";

import React, { useEffect, useState } from "react";
import { Gauge, Radio, History, Trophy, Flag } from "lucide-react";
import {
  DriverStanding,
  ConstructorStanding,
  SessionSummary,
  RaceWeekendInfo,
  HubMode,
  SeasonLifecycleStatus,
  SeasonRaceSummary
} from "@/types/f1";
import StandingsWidget from "./StandingsWidget";
import RaceWeekendView from "./RaceWeekendView";
import BetweenRacesView from "./BetweenRacesView";
import OffSeasonView, { OffSeasonHeroBanner } from "./OffSeasonView";
import SessionDetailDrawer from "./SessionDetailDrawer";
import ScheduleModal from "./ScheduleModal";

interface SessionItem {
  code: string;
  name: string;
  session_name?: string;
  date: string;
  time: string;
  completed: boolean;
}

interface Props {
  drivers: DriverStanding[];
  constructors: ConstructorStanding[];
  lastRaceResults: SessionSummary[];
  upcomingRace?: RaceWeekendInfo | null;
  weekendRace?: RaceWeekendInfo | null;
  initialMode?: HubMode;
  year: number;
  weekendYear?: number;
  lifecycle?: SeasonLifecycleStatus;
  seasonRaces?: SeasonRaceSummary[];
}

export default function ApexF1Hub({
  drivers = [],
  constructors = [],
  lastRaceResults = [],
  upcomingRace = null,
  weekendRace = null,
  initialMode = "between",
  year,
  weekendYear,
  lifecycle,
  seasonRaces = []
}: Props) {
  const [mode, setMode] = useState<HubMode>(initialMode);
  const [mobileSection, setMobileSection] = useState<"hub" | "standings">("hub");
  const [selectedSession, setSelectedSession] = useState<SessionItem | null>(null);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const isSeasonCompleted = Boolean(lifecycle?.isSeasonCompleted);
  const effectiveWeekendYear = weekendYear ?? year;

  // Active weekend info for "weekend" view (defaults to weekendRace or upcomingRace)
  const activeWeekend = weekendRace || upcomingRace;
  const isOpeningWeekend = Boolean(lifecycle?.isNextSeasonOpeningWeekend && activeWeekend);

  const mobileHubTabLabel =
    mode === "offseason"
      ? `Resumo ${year}`
      : mode === "weekend"
        ? "GP Atual & Sessões"
        : isSeasonCompleted
          ? "Último GP"
          : "Último & Próximo GP";

  return (
    <div className="space-y-5 sm:space-y-8">
      {/* Interactive Control Header with State Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border border-white/10 bg-[#12121A]/80 backdrop-blur-md p-3.5 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-f1-red text-white shadow-lg shadow-f1-red/30">
            <Gauge className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-black uppercase tracking-tight text-white flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>Pit<span className="text-f1-red">wall</span></span>
              <span className="text-[11px] sm:text-xs font-normal text-white/40 truncate">| Central de Inteligência & Telemetria</span>
            </h1>
            <p className="text-[11px] text-f1-subtle font-medium truncate">
              {isOpeningWeekend
                ? `Abertura da Temporada ${effectiveWeekendYear} · Fim de semana ao vivo`
                : isSeasonCompleted
                  ? `Temporada Oficial ${year} · Temporada encerrada · Resumo e estatísticas finais`
                  : `Temporada Oficial ${year} · Telemetria, resultados e estatísticas`}
            </p>
          </div>
        </div>

        {/* State Toggle Switcher (Alvos >= 44px para polegar) */}
        <div className="grid grid-cols-2 sm:flex items-center rounded-xl border border-white/10 bg-black/40 p-1 w-full sm:w-auto">
          {isOpeningWeekend ? (
            <>
              <button
                onClick={() => {
                  setMode("weekend");
                  setMobileSection("hub");
                }}
                className={`flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-3.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
                  mode === "weekend"
                    ? "bg-f1-red text-white shadow-md shadow-f1-red/30"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Radio className="h-3.5 w-3.5 shrink-0" />
                <span>Fim de Semana</span>
              </button>
              <button
                onClick={() => {
                  setMode("offseason");
                  setMobileSection("hub");
                }}
                className={`flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-3.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
                  mode === "offseason"
                    ? "bg-amber-500 text-black shadow-md shadow-amber-500/25"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Trophy className="h-3.5 w-3.5 shrink-0" />
                <span>Resumo {year}</span>
              </button>
            </>
          ) : isSeasonCompleted ? (
            <>
              <button
                onClick={() => {
                  setMode("offseason");
                  setMobileSection("hub");
                }}
                className={`flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-3.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
                  mode === "offseason"
                    ? "bg-amber-500 text-black shadow-md shadow-amber-500/25"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Trophy className="h-3.5 w-3.5 shrink-0" />
                <span>Resumo {year}</span>
              </button>
              <button
                onClick={() => {
                  setMode("between");
                  setMobileSection("hub");
                }}
                className={`flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-3.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
                  mode === "between"
                    ? "bg-white/15 text-white shadow-md"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Flag className="h-3.5 w-3.5 shrink-0" />
                <span>Último GP</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setMode("weekend");
                  setMobileSection("hub");
                }}
                className={`flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-3.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
                  mode === "weekend"
                    ? "bg-f1-red text-white shadow-md shadow-f1-red/30"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Radio className="h-3.5 w-3.5 shrink-0" />
                <span>Fim de Semana</span>
              </button>
              <button
                onClick={() => {
                  setMode("between");
                  setMobileSection("hub");
                }}
                className={`flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-3.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
                  mode === "between"
                    ? "bg-white/15 text-white shadow-md"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <History className="h-3.5 w-3.5 shrink-0" />
                <span>Entre Corridas</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile & Tablet Sub-tabs: Evita empilhar o Painel do GP e o Mundial Top 10 (Alvos >= 44px) */}
      <div className="grid grid-cols-2 xl:hidden rounded-xl border border-white/10 bg-[#12121A] p-1 shadow-lg">
        <button
          onClick={() => setMobileSection("hub")}
          className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
            mobileSection === "hub"
              ? "bg-white/15 text-white shadow"
              : "text-f1-subtle hover:text-white"
          }`}
        >
          {mobileHubTabLabel}
        </button>
        <button
          onClick={() => setMobileSection("standings")}
          className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider active:scale-[0.98] transition-all ${
            mobileSection === "standings"
              ? "bg-white/15 text-white shadow"
              : "text-f1-subtle hover:text-white"
          }`}
        >
          Mundial Top 10
        </button>
      </div>

      {/* Full-Width Off-Season Hero Banner (acima do grid de 2 colunas) */}
      {mode === "offseason" && lifecycle && (
        <div className={mobileSection === "hub" ? "block" : "hidden xl:block"}>
          <OffSeasonHeroBanner year={year} lifecycle={lifecycle} />
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start">
        {/* ============================================================ */}
        {/* LEFT COLUMN: Dynamic Race Hub (68% - xl:col-span-8) */}
        {/* ============================================================ */}
        <div className={`xl:col-span-8 min-w-0 ${mobileSection === "hub" ? "block" : "hidden xl:block"}`}>
          {mode === "offseason" && lifecycle ? (
            <OffSeasonView
              year={year}
              drivers={drivers}
              constructors={constructors}
              lastRaceResults={lastRaceResults}
              seasonRaces={seasonRaces}
              lifecycle={lifecycle}
              hideHero
            />
          ) : mode === "weekend" && activeWeekend ? (
            <RaceWeekendView
              raceInfo={activeWeekend}
              year={effectiveWeekendYear}
              onSelectSession={(session) => setSelectedSession(session)}
            />
          ) : (
            <BetweenRacesView
              lastRaceResults={lastRaceResults}
              upcomingRace={upcomingRace}
              year={year}
              onOpenSchedule={() => setScheduleModalOpen(true)}
            />
          )}
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: Standings Top 10 Widget (32% - xl:col-span-4) */}
        {/* ============================================================ */}
        <div className={`xl:col-span-4 xl:sticky xl:top-6 min-w-0 ${mobileSection === "standings" ? "block" : "hidden xl:block"}`}>
          <StandingsWidget
            drivers={drivers}
            constructors={constructors}
            year={year}
            isSeasonCompleted={isSeasonCompleted}
          />
        </div>
      </div>

      {/* Dynamic Session Details Drawer */}
      <SessionDetailDrawer
        isOpen={Boolean(selectedSession)}
        onClose={() => setSelectedSession(null)}
        session={selectedSession}
        year={effectiveWeekendYear}
        round={activeWeekend?.round_number || 14}
        circuitName={activeWeekend?.circuit_name || "Circuito"}
      />

      {/* Schedule Modal for Upcoming GP */}
      {upcomingRace && (
        <ScheduleModal
          isOpen={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
          upcomingRace={upcomingRace}
          year={year}
        />
      )}
    </div>
  );
}
