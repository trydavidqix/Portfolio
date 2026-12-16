"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { broadcasts, type Network } from "./data";

const Status = createContext<Network[]>([]);
const networks = Object.keys(broadcasts) as Network[];
const maxAge = 25_000;

export function useBroadcasts() {
  return useContext(Status);
}

// One request per page, shared by the rail, menu and footer. Only local channel URLs are allowed.
export function StreamStatus({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Network[]>([]);
  useEffect(() => {
    let request: AbortController | undefined;
    let next: number;
    let expiry: number;
    let last = "";

    function show(value: Network[]) {
      if (value.join() === last) return;
      last = value.join();
      setActive(value);
    }

    async function check() {
      window.clearTimeout(next);
      request?.abort();
      if (document.hidden) return;
      const current = new AbortController();
      request = current;
      const timeout = window.setTimeout(() => current.abort(), 4000);
      try {
        const response = await fetch("/live-status.json", { cache: "no-store", signal: current.signal });
        if (!response.ok) return;
        const data = await response.json();
        if (current.signal.aborted) return;
        const age = Date.now() - data.updatedAt;
        const fresh = Number.isFinite(data.updatedAt) && age >= -5000 && age < maxAge;
        const list =
          fresh && Array.isArray(data.networks)
            ? networks.filter((network) => data.networks.includes(network))
            : [];
        window.clearTimeout(expiry);
        show(list);
        if (list.length) expiry = window.setTimeout(() => show([]), maxAge - age);
      } catch {
        // A brief outage keeps the last confirmation only until its expiry.
      } finally {
        window.clearTimeout(timeout);
        if (request === current && !document.hidden) next = window.setTimeout(check, 5000);
      }
    }
    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.clearTimeout(next);
      window.clearTimeout(expiry);
      request?.abort();
      request = undefined;
    };
  }, []);

  return <Status.Provider value={active}>{children}</Status.Provider>;
}
