import {
  getDriverStandings,
  getConstructorStandings,
  getSessionSummary,
  getUpcomingRaceInfo,
  getLatestSeasonYear,
  getSeasonLifecycleStatus,
  getSeasonRacesSummary
} from "@/lib/db";
import type {
  HubMode,
  RaceWeekendInfo,
  SeasonRaceSummary,
  SessionSummary
} from "@/types/f1";
import ApexF1Hub from "@/components/hub/ApexF1Hub";

interface Props {
  searchParams?: {
    year?: string;
    mode?: HubMode;
    round?: string;
    test_waiting?: string;
  };
}

export default async function HomePage({ searchParams }: Props) {
  // A visão geral exibe sempre os dados da temporada mais recente ativa
  const year = await getLatestSeasonYear();
  const lifecycle = await getSeasonLifecycleStatus(year);

  const validModes: HubMode[] = ["weekend", "between", "offseason"];
  const requestedMode =
    searchParams?.mode && validModes.includes(searchParams.mode)
      ? searchParams.mode
      : undefined;

  const parsedRound = searchParams?.round ? parseInt(searchParams.round, 10) : NaN;
  const hasExplicitRound = !Number.isNaN(parsedRound) && parsedRound > 0;

  let upcomingRacePromise: Promise<RaceWeekendInfo | null>;
  let weekendRacePromise: Promise<RaceWeekendInfo | null>;
  let seasonRacesPromise: Promise<SeasonRaceSummary[]>;
  let weekendYear: number | undefined;

  if (lifecycle.isSeasonCompleted) {
    // Regra crítica: temporada concluída nunca consulta latestCompleted + 1 (rodada inexistente)
    upcomingRacePromise = Promise.resolve(null);
    seasonRacesPromise = getSeasonRacesSummary(year);

    if (lifecycle.isNextSeasonOpeningWeekend && lifecycle.nextSeasonYear) {
      weekendYear = lifecycle.nextSeasonYear;
      const targetRound = hasExplicitRound ? parsedRound : 1;
      weekendRacePromise = getUpcomingRaceInfo(lifecycle.nextSeasonYear, targetRound);
    } else if (requestedMode === "weekend" || hasExplicitRound) {
      const targetRound = hasExplicitRound ? parsedRound : lifecycle.latestCompletedRound;
      weekendRacePromise =
        targetRound > 0 ? getUpcomingRaceInfo(year, targetRound) : Promise.resolve(null);
    } else {
      weekendRacePromise = Promise.resolve(null);
    }
  } else {
    const nextRound = lifecycle.nextRoundNumber ?? (lifecycle.latestCompletedRound + 1);
    const weekendRound = hasExplicitRound
      ? parsedRound
      : (lifecycle.activeWeekendRound ?? nextRound);

    // Evita requisições duplicadas caso a rodada ativa seja a mesma da próxima corrida
    upcomingRacePromise = getUpcomingRaceInfo(year, nextRound);
    weekendRacePromise =
      weekendRound === nextRound
        ? upcomingRacePromise
        : getUpcomingRaceInfo(year, weekendRound);
    seasonRacesPromise =
      requestedMode === "offseason"
        ? getSeasonRacesSummary(year)
        : Promise.resolve<SeasonRaceSummary[]>([]);
  }

  const lastRaceResultsPromise: Promise<SessionSummary[]> =
    lifecycle.latestCompletedRound > 0
      ? getSessionSummary(year, lifecycle.latestCompletedRound, "Race")
      : Promise.resolve([]);

  // Fetch real data in parallel directly from Supabase / dbt views
  const [drivers, constructors, lastRaceResults, upcomingRace, weekendRace, seasonRaces] =
    await Promise.all([
      getDriverStandings(year),
      getConstructorStandings(year),
      lastRaceResultsPromise,
      upcomingRacePromise,
      weekendRacePromise,
      seasonRacesPromise
    ]);

  // Permite testar visualmente o estado "Aguardando dados" via ?test_waiting=true
  if (searchParams?.test_waiting === "true" && weekendRace?.sessions) {
    weekendRace.sessions = weekendRace.sessions.map((sess, idx) => {
      if (idx === 1) {
        return { ...sess, completed: false, waiting_data: true, leader: undefined };
      }
      return sess;
    });
  }

  // Respeita override via ?mode=, ou deriva do ciclo de vida da temporada
  const initialMode: HubMode =
    requestedMode ??
    (lifecycle.phase === "offseason" || lifecycle.phase === "preseason"
      ? "offseason"
      : lifecycle.isLiveWeekend
        ? "weekend"
        : "between");

  return (
    <ApexF1Hub
      drivers={drivers}
      constructors={constructors}
      lastRaceResults={lastRaceResults}
      upcomingRace={upcomingRace}
      weekendRace={weekendRace ?? undefined}
      initialMode={initialMode}
      year={year}
      weekendYear={weekendYear}
      lifecycle={lifecycle}
      seasonRaces={seasonRaces}
    />
  );
}
