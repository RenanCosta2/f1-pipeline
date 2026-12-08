"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Trophy,
  Flag,
  Activity,
  Gauge,
  Github,
  Database,
  Menu,
  X,
  Layers,
  Sparkles,
  ChevronRight,
  Users,
  Shield,
  MapPin
} from "lucide-react";
import type { SeasonPhase } from "@/types/f1";

interface SidebarProps {
  seasonYear?: number;
  seasonPhase?: SeasonPhase;
}

export default function Sidebar({ seasonYear, seasonPhase = "between_races" }: SidebarProps = {}) {
  const displayYear = seasonYear ?? new Date().getFullYear();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOffSeason = seasonPhase === "offseason";
  const isPreSeason = seasonPhase === "preseason";

  const statusConfig = isOffSeason
    ? {
        mobilePillText: `${displayYear} Finalizada`,
        mobilePillClass: "bg-amber-500/10 border-amber-500/20 text-amber-400",
        mobileDotClass: "bg-amber-400",
        desktopPing: false,
        desktopDotClass: "bg-amber-400",
        desktopBadgeText: "Off-Season",
        desktopBadgeClass: "text-amber-400 bg-amber-500/10 border-amber-500/20",
        overviewDescription: "Resumo da temporada e último GP",
        overviewBadgeText: "Resumo",
        overviewBadgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30"
      }
    : isPreSeason
      ? {
          mobilePillText: "Pré-Temporada",
          mobilePillClass: "bg-sky-500/10 border-sky-500/20 text-sky-400",
          mobileDotClass: "bg-sky-400",
          desktopPing: false,
          desktopDotClass: "bg-sky-400",
          desktopBadgeText: "Pré-Temporada",
          desktopBadgeClass: "text-sky-400 bg-sky-500/10 border-sky-500/20",
          overviewDescription: "Resumo da temporada e pré-temporada",
          overviewBadgeText: "Resumo",
          overviewBadgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30"
        }
      : {
          mobilePillText: `${displayYear} Live`,
          mobilePillClass: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
          mobileDotClass: "bg-emerald-400 animate-pulse",
          desktopPing: true,
          desktopDotClass: "bg-emerald-500",
          desktopBadgeText: "Ao Vivo",
          desktopBadgeClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
          overviewDescription: "Hub ao vivo e último GP",
          overviewBadgeText: "Live",
          overviewBadgeClass: "bg-f1-red/20 text-f1-red border-f1-red/30"
        };

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const navLinks = [
    {
      name: "Visão Geral",
      description: statusConfig.overviewDescription,
      href: "/",
      icon: Flag,
      badge: statusConfig.overviewBadgeText,
      badgeClass: statusConfig.overviewBadgeClass
    },
    {
      name: "Temporada",
      description: "Classificação, matriz e corridas",
      href: "/season",
      icon: Trophy
    },
    {
      name: "Pilotos",
      description: "Galeria e perfis de carreira",
      href: "/drivers",
      icon: Users
    },
    {
      name: "Equipes",
      description: "Galeria e perfis históricos",
      href: "/teams",
      icon: Shield
    },
    {
      name: "Circuitos",
      description: "Autódromos, recordes e histórico",
      href: "/circuits",
      icon: MapPin
    }
  ];

  return (
    <>
      {/* ========================================================================= */}
      {/* MOBILE & TABLET TOP BAR (Visível em telas < lg para liberar 100% da largura) */}
      {/* ========================================================================= */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#0B0B10]/95 px-4 py-2.5 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
          <div className="flex h-8 w-10 items-center justify-center rounded-lg bg-f1-red font-black italic tracking-tighter text-white text-xs shadow-md shadow-f1-red/30">
            F1
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black uppercase tracking-wider text-white leading-none">
              Pit<span className="text-f1-red">wall</span>
            </span>
            <span className="text-[10px] text-f1-subtle font-mono tracking-tight mt-0.5 hidden sm:inline">
              Motorsport Intelligence
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2.5">
          {/* Season Status Pill Compacto */}
          <div
            className={`hidden xs:flex sm:flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase ${statusConfig.mobilePillClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.mobileDotClass}`} />
            <span>{statusConfig.mobilePillText}</span>
          </div>

          {/* Touch Target >= 44x44px */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 active:scale-95 transition-all"
            aria-label={mobileOpen ? "Fechar menu de sistema" : "Abrir menu de sistema"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ========================================================================= */}
      {/* SIDEBAR CONTAINER (Fixo na lateral esquerda apenas em Desktop lg+, gaveta em < lg) */}
      {/* ========================================================================= */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 h-[100dvh] md:h-screen w-64 lg:w-72 flex-shrink-0 flex flex-col justify-between border-r border-white/10 bg-[#0B0B10] transition-transform duration-300 ease-in-out md:translate-x-0 ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top Section: Logo & Live Status */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 group min-h-[44px]"
            >
              <div className="flex h-9 w-12 items-center justify-center rounded-lg bg-f1-red font-black italic tracking-tighter text-white shadow-lg shadow-f1-red/30 transition-transform group-hover:scale-105">
                F1
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black uppercase tracking-wider text-white leading-none">
                  Pit<span className="text-f1-red">wall</span>
                </span>
                <span className="text-[10px] text-f1-subtle font-mono tracking-tight mt-1">
                  Motorsport Intelligence
                </span>
              </div>
            </Link>

            {/* Mobile/Tablet Close Button >= 44x44px */}
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden flex h-11 w-11 items-center justify-center rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Fechar gaveta lateral"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Dynamic Season Status Badge */}
          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0">
                {statusConfig.desktopPing && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className={`relative inline-flex rounded-full h-2 w-2 ${statusConfig.desktopDotClass}`} />
              </span>
              <span className="font-bold text-white text-[11px] uppercase tracking-wide truncate">
                Temporada {displayYear}
              </span>
            </div>
            <span
              className={`shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${statusConfig.desktopBadgeClass}`}
            >
              {statusConfig.desktopBadgeText}
            </span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div>
            <p className="px-3 text-[10px] font-black uppercase tracking-widest text-f1-subtle mb-3 flex items-center gap-2">
              <Layers className="h-3 w-3 text-f1-red" />
              Módulos de Análise
            </p>

            <nav className="space-y-1.5" aria-label="Navegação lateral principal">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(link.href));

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`group relative flex items-center justify-between rounded-xl px-3.5 py-3 text-xs font-bold transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-f1-red/20 via-f1-red/10 to-transparent text-white border-l-4 border-f1-red shadow-md shadow-f1-red/10"
                        : "text-white/60 hover:text-white hover:bg-white/5 border-l-4 border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                          isActive
                            ? "bg-f1-red text-white shadow-md shadow-f1-red/40"
                            : "bg-white/5 text-white/60 group-hover:text-white group-hover:bg-white/10"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`font-black uppercase tracking-wider text-xs ${
                            isActive ? "text-white" : "text-white/80 group-hover:text-white"
                          }`}
                        >
                          {link.name}
                        </p>
                        <p className="text-[10px] text-f1-subtle font-medium truncate mt-0.5">
                          {link.description}
                        </p>
                      </div>
                    </div>

                    {link.badge ? (
                      <span
                        className={`flex-shrink-0 text-[9px] font-black uppercase border px-1.5 py-0.5 rounded ${
                          link.badgeClass || "bg-f1-red/20 text-f1-red border-f1-red/30"
                        }`}
                      >
                        {link.badge}
                      </span>
                    ) : (
                      <ChevronRight
                        className={`h-3.5 w-3.5 flex-shrink-0 transition-transform ${
                          isActive
                            ? "text-f1-red translate-x-0.5"
                            : "text-white/20 group-hover:text-white/60 group-hover:translate-x-0.5"
                        }`}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Quick Platform Info Widget */}
          <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-zinc-300 text-xs font-black uppercase tracking-wider">
              <Activity className="h-3.5 w-3.5 text-f1-red" />
              <span>Pitwall Intelligence</span>
            </div>
            <p className="text-[11px] text-f1-subtle leading-relaxed">
              Plataforma independente de telemetria, tempos de volta e análise estatística oficial da Fórmula 1.
            </p>
            <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Feed de Telemetria Operacional</span>
            </div>
          </div>
        </div>

        {/* Bottom Section: System Health & GitHub */}
        <div className="p-4 border-t border-white/10 space-y-3 bg-black/40">
          <div className="flex items-center justify-between text-xs text-f1-subtle">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-white/80">Sistemas Online</span>
            </div>
            <span className="text-[10px] font-mono text-white/40">v1.0.0</span>
          </div>

          <a
            href="https://github.com/RenanCosta2/f1-pipeline"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs font-bold text-white hover:bg-white/10 hover:border-f1-red/40 transition-all group"
          >
            <Github className="h-4 w-4 text-white/70 group-hover:text-white transition-colors" />
            <span>Código Aberto (GitHub)</span>
          </a>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* MOBILE & TABLET BOTTOM NAVIGATION DOCK (Thumb-zone, alvos >= 48px, < lg) */}
      {/* ========================================================================= */}
      <nav
        aria-label="Navegação principal inferior mobile e tablet"
        className="md:hidden fixed bottom-0 inset-x-0 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-3 sm:w-[540px] z-30 border-t sm:border border-white/10 sm:border-white/15 bg-[#0B0B10]/95 sm:rounded-2xl backdrop-blur-xl px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] sm:pb-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.75)]"
      >
        <div className="grid grid-cols-5 gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            const shortName = link.name === "Visão Geral" ? "Hub" : link.name;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 active:scale-95 transition-all ${
                  isActive
                    ? "text-white bg-f1-red/15"
                    : "text-white/55 hover:text-white/85 hover:bg-white/5"
                }`}
              >
                {isActive && (
                  <span className="absolute top-0.5 h-0.5 w-7 rounded-full bg-f1-red" />
                )}
                <Icon className={`h-5 w-5 ${isActive ? "text-f1-red" : ""}`} />
                <span className="text-[10px] sm:text-[11px] font-bold tracking-tight leading-none">
                  {shortName}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
