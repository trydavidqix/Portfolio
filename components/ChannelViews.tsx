"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import initial from "../public/channel-views.json";
import { channels, t, type LocaleProps } from "./data";
import { dayOffset, isReport, lastCompleteDay, trackedChannels } from "./channel-data";
import { NetworkIcon } from "./Brand";

const refreshMs = 60_000;
const feed = "https://raw.githubusercontent.com/trydavidqix/Portfolio/channel-data/channel-views.json";
const lastReportKey = "dw.channel-views.v1";

export function ChannelViews({ lang }: LocaleProps) {
  const [report, setReport] = useState(initial);
  const tr = t(lang);
  const locale = tr("pt-BR", "en-US");
  const months = tr(
    "jan fev mar abr mai jun jul ago set out nov dez",
    "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec",
  ).split(" ");
  const date = (iso: string, year: boolean) => {
    const [y, m, d] = iso.split("-");
    return [Number(d), months[Number(m) - 1], ...(year ? [y] : [])].join(" ");
  };
  const first = dayOffset(report.through, -29);
  const period =
    date(first, first.slice(0, 4) !== report.through.slice(0, 4)) + " – " + date(report.through, true);

  useEffect(() => {
    let current = initial;
    function accept(next: unknown) {
      if (!isReport(next) || next.through > lastCompleteDay() || next.through < current.through) return;
      if (
        next.through === current.through &&
        trackedChannels.every((c) => current.views[c] === next.views[c])
      )
        return;
      current = next;
      setReport(next);
      try {
        localStorage.setItem(lastReportKey, JSON.stringify(next));
      } catch {
        // Storage is optional in private windows.
      }
    }
    try {
      accept(JSON.parse(localStorage.getItem(lastReportKey) ?? "null"));
    } catch {
      // The export already includes a verified snapshot for the first visit.
    }

    let timer: number;
    let active: AbortController | undefined;
    async function refresh() {
      window.clearTimeout(timer);
      active?.abort();
      if (document.hidden) return;
      const request = new AbortController();
      active = request;
      const timeout = window.setTimeout(() => request.abort(), 10_000);
      try {
        const response = await fetch(feed, {
          cache: "no-store",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: request.signal,
        });
        if (!response.ok) return;
        const next: unknown = await response.json();
        if (!request.signal.aborted) accept(next);
      } catch {
        // Keep the last complete report, including its original dates.
      } finally {
        window.clearTimeout(timeout);
        if (active === request && !document.hidden) timer = window.setTimeout(refresh, refreshMs);
      }
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.clearTimeout(timer);
      active?.abort();
      active = undefined;
    };
  }, []);

  return (
    <div aria-live="polite" aria-atomic="true">
      <div className="stats">
        {trackedChannels.map((channel) => (
          <a href={channels[channel]} key={channel} target="_blank" rel="noopener noreferrer">
            <span>
              <NetworkIcon network={channel} />
              {channel}
              <ArrowUpRight size={16} />
            </span>
            <strong>{report.views[channel].toLocaleString(locale)}</strong>
          </a>
        ))}
      </div>
      <p className="source">
        {period} · {tr("30 dias", "30 days")} · Metricool
      </p>
    </div>
  );
}
