"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Trophy,
  Award,
  Flag,
  Calendar,
  Clock,
  ArrowUpRight,
  Users,
  Shield,
  MapPin,
  AlertTriangle,
  Sparkles,
  Grid3X3,
  Crown,
  Compass
} from "lucide-react";
import type {
  DriverStanding,
  ConstructorStanding,
  SessionSummary,
  SeasonRaceSummary,
  SeasonLifecycleStatus
} from "@/types/f1";
import DriverLink from "@/lib/driverUtils";
import TeamLink from "@/lib/teamUtils";
import CircuitLink, { getCountryFlag } from "@/lib/circuitUtils";
import { getTeamColor, getTeamAbbr } from "./StandingsWidget";

export interface OffSeasonHeroBannerProps {
  year: number;
  lifecycle: SeasonLifecycleStatus;
}

interface Props {
  year: number;
  drivers: DriverStanding[];
  constructors: ConstructorStanding[];
  lastRaceResults: SessionSummary[];
  seasonRaces: SeasonRaceSummary[];
  lifecycle: SeasonLifecycleStatus;
  hideHero?: boolean;
}

function getInitials(name?: string | null): string {
  if (!name) return "F1";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatOpeningDate(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  })
    .format(parsed)
    .replace(/\./g, "");
}

function formatPoints(pts?: number | null): string {
  if (pts == null || Number.isNaN(pts)) return "0";
  return Number.isInteger(pts) ? String(pts) : pts.toFixed(1);
}

export function OffSeasonHeroBanner({ year, lifecycle }: OffSeasonHeroBannerProps) {
  const isPreseason = lifecycle.phase === "preseason";
  const nextSeasonYear = lifecycle.nextSeasonYear ?? year + 1;
  const hasNextSeasonCalendar = Boolean(
    lifecycle.nextSeasonYear && lifecycle.nextSeasonFirstRaceDate
  );
  const formattedOpeningDate = formatOpeningDate(lifecycle.nextSeasonFirstRaceDate);
  const daysUntilNext =
    typeof lifecycle.daysUntilNextSeason === "number"
      ? Math.max(0, lifecycle.daysUntilNextSeason)
      : null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#12121A] p-4 sm:p-6 lg:p-7 shadow-xl animate-fadeIn">
      {/* Subtle ambient accent */}
      <div
        className={`pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl opacity-20 ${
          isPreseason ? "bg-sky-500" : "bg-amber-500"
        }`}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-f1-red to-transparent opacity-80" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
        {/* Left: Season Completed Identity */}
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${
                isPreseason
                  ? "border-sky-500/35 bg-sky-500/15 text-sky-300"
                  : "border-amber-500/35 bg-amber-500/15 text-amber-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPreseason ? "bg-sky-400" : "bg-amber-400"
                }`}
              />
              {isPreseason
                ? `Pré-Temporada ${nextSeasonYear}`
                : `Temporada ${year} Encerrada`}
            </span>
            <span className="font-mono tabular-nums text-[11px] font-bold uppercase tracking-wider text-f1-subtle">
              {lifecycle.completedRounds}/{lifecycle.totalRounds} Etapas Concluídas
            </span>
          </div>

          <div>
            <h2 className="text-fluid-hero font-black uppercase tracking-tight text-white">
              Balanço Oficial <span className="text-amber-400">{year}</span>
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-f1-subtle leading-relaxed max-w-2xl">
              {isPreseason
                ? `Os títulos de ${year} foram definidos. Confira o resumo consolidado enquanto o grid se prepara para a abertura de ${nextSeasonYear}.`
                : `Todas as bandeiradas de ${year} foram dadas. Explore os campeões mundiais, métricas consolidadas e o histórico completo no Pitwall.`}
            </p>
          </div>
        </div>

        {/* Right: Next Season Countdown OR Off-Season Placeholder */}
        <div className="lg:col-span-5">
          {hasNextSeasonCalendar ? (
            <div className="rounded-xl border border-white/10 bg-[#0B0B10]/85 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  <Calendar className="h-3.5 w-3.5 text-f1-red" />
                  Abertura {lifecycle.nextSeasonYear}
                </span>
                {formattedOpeningDate && (
                  <span className="font-mono tabular-nums text-[10px] font-bold uppercase text-f1-subtle">
                    {formattedOpeningDate}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-black uppercase tracking-tight text-white truncate">
                    {lifecycle.nextSeasonFirstRaceName || `GP de Abertura ${nextSeasonYear}`}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-f1-subtle min-w-0">
                    <span className="shrink-0">
                      {getCountryFlag(lifecycle.nextSeasonFirstRaceCountry)}
                    </span>
                    {lifecycle.nextSeasonFirstRaceCircuit ? (
                      <CircuitLink
                        circuitName={lifecycle.nextSeasonFirstRaceCircuit}
                        className="truncate hover:text-white transition-colors"
                      >
                        {lifecycle.nextSeasonFirstRaceCircuit}
                        {lifecycle.nextSeasonFirstRaceCountry
                          ? ` · ${lifecycle.nextSeasonFirstRaceCountry}`
                          : ""}
                      </CircuitLink>
                    ) : (
                      <span className="truncate">
                        {lifecycle.nextSeasonFirstRaceCountry || "Calendário Oficial FIA"}
                      </span>
                    )}
                  </div>
                </div>

                {daysUntilNext !== null && (
                  <div className="shrink-0 rounded-xl border border-f1-red/30 bg-f1-red/10 px-3.5 py-2 text-center">
                    <span className="block font-mono tabular-nums text-2xl sm:text-3xl font-black text-white leading-none">
                      {daysUntilNext}
                    </span>
                    <span className="mt-1 block font-mono text-[9px] font-bold uppercase tracking-wider text-f1-red">
                      {daysUntilNext === 1 ? "Dia" : "Dias"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/20 bg-[#0B0B10]/80 p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>Próxima Temporada</span>
              </div>
              <p className="text-sm sm:text-base font-black uppercase tracking-tight text-white leading-snug">
                Off-Season · Aguardando calendário oficial {year + 1}
              </p>
              <p className="text-xs text-f1-subtle leading-relaxed">
                Enquanto os motores descansam, explore os dados históricos da F1
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function OffSeasonView({
  year,
  drivers = [],
  constructors = [],
  seasonRaces = [],
  lifecycle,
  hideHero = false
}: Props) {
  const championDriver = drivers[0] ?? null;
  const runnerUpDriver = drivers[1] ?? null;
  const championTeam = constructors[0] ?? null;
  const runnerUpTeam = constructors[1] ?? null;

  const driverLeadPts =
    championDriver && runnerUpDriver
      ? Math.max(0, championDriver.total_points - runnerUpDriver.total_points)
      : null;

  const teamLeadPts =
    championTeam && runnerUpTeam
      ? Math.max(0, championTeam.total_points - runnerUpTeam.total_points)
      : null;

  const stats = useMemo(() => {
    const totalRounds = lifecycle.totalRounds || seasonRaces.length;

    const winnerDriverKeys = new Set<string>();
    const winnerTeamKeys = new Set<string>();
    let totalDnfs = 0;

    for (const race of seasonRaces) {
      const driverKey = (
        race.race_winner_driver_id ||
        race.race_winner_driver ||
        race.driver_id ||
        race.winner_name ||
        ""
      )
        .trim()
        .toLowerCase();
      if (driverKey) winnerDriverKeys.add(driverKey);

      const teamKey = (race.race_winner_team || race.team_name || "")
        .trim()
        .toLowerCase();
      if (teamKey) winnerTeamKeys.add(teamKey);

      if (typeof race.total_dnfs === "number" && !Number.isNaN(race.total_dnfs)) {
        totalDnfs += race.total_dnfs;
      }
    }

    const distinctWinners =
      winnerDriverKeys.size > 0
        ? winnerDriverKeys.size
        : drivers.filter((d) => (d.race_wins ?? d.total_wins ?? 0) > 0).length;

    const distinctWinningTeams =
      winnerTeamKeys.size > 0
        ? winnerTeamKeys.size
        : constructors.filter((c) => (c.race_wins ?? c.total_wins ?? 0) > 0).length;

    return {
      totalRounds,
      distinctWinners,
      distinctWinningTeams,
      totalDnfs
    };
  }, [lifecycle.totalRounds, seasonRaces, drivers, constructors]);

  const championDriverColor = getTeamColor(
    championDriver?.team_name,
    championDriver?.team_color
  );
  const championTeamColor = getTeamColor(
    championTeam?.team_name,
    championTeam?.team_color
  );

  const exploreLinks = [
    {
      href: "/season",
      title: "Matriz da Temporada",
      subtitle: `Resultados completos de ${year}`,
      icon: Grid3X3
    },
    {
      href: "/drivers",
      title: "Perfis de Pilotos",
      subtitle: "Estatísticas e histórico",
      icon: Users
    },
    {
      href: "/teams",
      title: "Escuderias",
      subtitle: "Construtores e campanhas",
      icon: Shield
    },
    {
      href: "/circuits",
      title: "Circuitos",
      subtitle: "Traçados e recordes",
      icon: MapPin
    }
  ];

  return (
    <div
      className={`${
        hideHero ? "space-y-5" : "space-y-5 sm:space-y-7"
      } animate-fadeIn`}
    >
      {/* ===================================================================== */}
      {/* 1. HERO BANNER DE PÓS-TEMPORADA / OFF-SEASON                          */}
      {/* ===================================================================== */}
      {!hideHero && <OffSeasonHeroBanner year={year} lifecycle={lifecycle} />}

      {/* ===================================================================== */}
      {/* 2. CARDS DE CAMPEÕES MUNDIAIS DE {year}                               */}
      {/* ===================================================================== */}
      {(championDriver || championTeam) && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-f1-subtle">
              <Crown className="h-4 w-4 text-amber-400" />
              <span>Campeões Mundiais · {year}</span>
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-400/90">
              Classificação Final
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Driver World Champion Card */}
            {championDriver && (
              <div className="relative overflow-hidden rounded-2xl border border-amber-500/40 bg-[#13131A] p-4 sm:p-5 flex flex-col justify-between shadow-lg">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-300" />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-amber-400">
                      <Trophy className="h-3.5 w-3.5" />
                      Campeão de Pilotos
                    </span>
                    <DriverLink
                      driverId={championDriver.driver_id}
                      driverName={championDriver.driver_full_name}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 hover:text-white transition-all group"
                    >
                      <span>Perfil</span>
                      <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </DriverLink>
                  </div>

                  <div className="flex items-center gap-3.5 min-w-0">
                    <DriverLink
                      driverId={championDriver.driver_id}
                      driverName={championDriver.driver_full_name}
                      className="shrink-0"
                    >
                      <div
                        className="relative h-14 w-14 sm:h-16 sm:w-16 overflow-hidden rounded-full border-2 border-amber-400 bg-black/50 shadow-lg shadow-amber-500/15 transition-transform hover:scale-105"
                      >
                        {championDriver.driver_headshot_url ? (
                          <img
                            src={championDriver.driver_headshot_url}
                            alt={championDriver.driver_full_name}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center font-mono text-base font-black text-amber-300">
                            {getInitials(championDriver.driver_full_name)}
                          </span>
                        )}
                      </div>
                    </DriverLink>

                    <div className="min-w-0 flex-1">
                      <DriverLink
                        driverId={championDriver.driver_id}
                        driverName={championDriver.driver_full_name}
                      >
                        <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white truncate hover:text-amber-300 transition-colors">
                          {championDriver.driver_full_name}
                        </h3>
                      </DriverLink>
                      <div className="mt-0.5 flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-1 rounded-full shrink-0"
                          style={{ backgroundColor: championDriverColor }}
                        />
                        <TeamLink
                          teamName={championDriver.team_name}
                          className="text-xs font-semibold text-f1-subtle hover:text-white truncate"
                        >
                          {championDriver.team_name || "Fórmula 1"}
                        </TeamLink>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="mt-4 pt-3.5 border-t border-white/10 space-y-2.5">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] py-2 px-1.5">
                      <span className="block font-mono tabular-nums text-base sm:text-lg font-black text-amber-400 leading-none">
                        {formatPoints(championDriver.total_points)}
                      </span>
                      <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-f1-subtle">
                        Pontos
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/30 py-2 px-1.5">
                      <span className="block font-mono tabular-nums text-base sm:text-lg font-black text-white leading-none">
                        {championDriver.total_wins}
                      </span>
                      <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-f1-subtle">
                        Vitórias
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/30 py-2 px-1.5">
                      <span className="block font-mono tabular-nums text-base sm:text-lg font-black text-white leading-none">
                        {championDriver.total_podiums}
                      </span>
                      <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-f1-subtle">
                        Pódios
                      </span>
                    </div>
                  </div>

                  {runnerUpDriver && driverLeadPts !== null && (
                    <div className="flex items-center justify-between gap-2 text-[11px] text-f1-subtle pt-0.5">
                      <span className="truncate">
                        Margem sobre{" "}
                        <DriverLink
                          driverId={runnerUpDriver.driver_id}
                          driverName={runnerUpDriver.driver_full_name}
                          className="font-semibold text-white/85 hover:text-white"
                        >
                          {runnerUpDriver.driver_full_name}
                        </DriverLink>
                      </span>
                      <span className="shrink-0 font-mono tabular-nums font-black text-emerald-400">
                        +{formatPoints(driverLeadPts)} pts
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Constructor World Champion Card */}
            {championTeam && (
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#13131A] p-4 sm:p-5 flex flex-col justify-between shadow-lg">
                <div
                  className="absolute inset-x-0 top-0 h-1.5"
                  style={{ backgroundColor: championTeamColor }}
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-amber-400">
                      <Shield className="h-3.5 w-3.5" />
                      Campeã de Construtores
                    </span>
                    <TeamLink
                      teamName={championTeam.team_name}
                      teamId={championTeam.team_id}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold text-white/80 hover:bg-white/15 hover:text-white transition-all group"
                    >
                      <span>Escuderia</span>
                      <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </TeamLink>
                  </div>

                  <div className="flex items-center gap-3.5 min-w-0">
                    <TeamLink
                      teamName={championTeam.team_name}
                      teamId={championTeam.team_id}
                      className="shrink-0"
                    >
                      <div
                        className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border font-mono text-lg sm:text-xl font-black text-white shadow-lg transition-transform hover:scale-105"
                        style={{
                          backgroundColor: `${championTeamColor}26`,
                          borderColor: `${championTeamColor}80`
                        }}
                      >
                        {getTeamAbbr(championTeam.team_name)}
                      </div>
                    </TeamLink>

                    <div className="min-w-0 flex-1">
                      <TeamLink
                        teamName={championTeam.team_name}
                        teamId={championTeam.team_id}
                      >
                        <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white truncate hover:text-amber-300 transition-colors">
                          {championTeam.team_name}
                        </h3>
                      </TeamLink>
                      <p className="mt-0.5 text-xs font-medium text-f1-subtle truncate">
                        Título Mundial de Construtores {year}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="mt-4 pt-3.5 border-t border-white/10 space-y-2.5">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div
                      className="rounded-xl border py-2 px-1.5"
                      style={{
                        borderColor: `${championTeamColor}40`,
                        backgroundColor: `${championTeamColor}14`
                      }}
                    >
                      <span className="block font-mono tabular-nums text-base sm:text-lg font-black text-white leading-none">
                        {formatPoints(championTeam.total_points)}
                      </span>
                      <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-f1-subtle">
                        Pontos
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/30 py-2 px-1.5">
                      <span className="block font-mono tabular-nums text-base sm:text-lg font-black text-white leading-none">
                        {championTeam.total_wins}
                      </span>
                      <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-f1-subtle">
                        Vitórias
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/30 py-2 px-1.5">
                      <span className="block font-mono tabular-nums text-base sm:text-lg font-black text-white leading-none">
                        {championTeam.total_podiums}
                      </span>
                      <span className="mt-1 block text-[9px] font-bold uppercase tracking-wider text-f1-subtle">
                        Pódios
                      </span>
                    </div>
                  </div>

                  {runnerUpTeam && teamLeadPts !== null && (
                    <div className="flex items-center justify-between gap-2 text-[11px] text-f1-subtle pt-0.5">
                      <span className="truncate">
                        Margem sobre{" "}
                        <TeamLink
                          teamName={runnerUpTeam.team_name}
                          teamId={runnerUpTeam.team_id}
                          className="font-semibold text-white/85 hover:text-white"
                        >
                          {runnerUpTeam.team_name}
                        </TeamLink>
                      </span>
                      <span className="shrink-0 font-mono tabular-nums font-black text-emerald-400">
                        +{formatPoints(teamLeadPts)} pts
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* 3. KPIS CONSOLIDADOS DA TEMPORADA {year}                              */}
      {/* ===================================================================== */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-f1-subtle">
            <Sparkles className="h-4 w-4 text-f1-red" />
            <span>Números da Temporada {year}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-white/10 bg-[#12121A] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-f1-subtle">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Grandes Prêmios
              </span>
              <Flag className="h-3.5 w-3.5 text-f1-red shrink-0" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-black text-white leading-none">
              {stats.totalRounds}
            </p>
            <p className="mt-1 text-[10px] text-f1-subtle truncate">
              Etapas no calendário
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#12121A] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-f1-subtle">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Vencedores Diferentes
              </span>
              <Award className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-black text-white leading-none">
              {stats.distinctWinners}
            </p>
            <p className="mt-1 text-[10px] text-f1-subtle truncate">
              Pilotos no lugar mais alto
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#12121A] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-f1-subtle">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Equipes Vencedoras
              </span>
              <Shield className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-black text-white leading-none">
              {stats.distinctWinningTeams}
            </p>
            <p className="mt-1 text-[10px] text-f1-subtle truncate">
              Construtores com vitórias
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#12121A] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-f1-subtle">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Abandonos (DNFs)
              </span>
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-black text-white leading-none">
              {stats.totalDnfs}
            </p>
            <p className="mt-1 text-[10px] text-f1-subtle truncate">
              Retiradas em corridas
            </p>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. EXPLORAR NO PITWALL (ATALHOS 2x2)                                  */}
      {/* ===================================================================== */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-f1-subtle">
            <Compass className="h-4 w-4 text-f1-red" />
            <span>Explorar no Pitwall</span>
          </div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/40">
            Dados Históricos
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {exploreLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#12121A] p-4 hover:border-f1-red/40 hover:bg-white/[0.04] active:scale-[0.98] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/75 group-hover:border-f1-red/40 group-hover:bg-f1-red/15 group-hover:text-f1-red transition-colors">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-black uppercase tracking-tight text-white leading-snug">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-f1-subtle mt-0.5 leading-snug">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-white/30 group-hover:text-f1-red group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
