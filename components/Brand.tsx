"use client";

import { broadcasts, channels, href, t, type LocaleProps, type Network } from "./data";
import { useBroadcasts } from "./StreamStatus";

export function Logo({ lang }: LocaleProps) {
  return (
    <a
      className="brand"
      href={href(lang)}
      aria-label={t(lang)("David William, início", "David William, home")}
    >
      <img width="105" height="40" src="/dw.svg" alt="DW." />
      <span>David William</span>
    </a>
  );
}

export function NetworkIcon({ network }: { network: Network }) {
  const paths = {
    Instagram: (
      <g fill="none" stroke="currentColor" strokeWidth="2.15">
        <rect x="2.3" y="2.3" width="19.4" height="19.4" rx="5.6" />
        <circle cx="12" cy="12" r="4.65" />
        <circle cx="17.95" cy="6.1" r="1.25" fill="currentColor" stroke="none" />
      </g>
    ),
    YouTube: (
      <path
        fillRule="evenodd"
        d="M23.48 6.4a3.02 3.02 0 0 0-2.12-2.14C19.5 3.75 12 3.75 12 3.75s-7.5 0-9.36.51A3.02 3.02 0 0 0 .52 6.4 31.7 31.7 0 0 0 0 12c0 1.86.17 3.74.52 5.6a3.02 3.02 0 0 0 2.12 2.14c1.86.51 9.36.51 9.36.51s7.5 0 9.36-.51a3.02 3.02 0 0 0 2.12-2.14A31.7 31.7 0 0 0 24 12c0-1.86-.17-3.74-.52-5.6ZM9.6 15.58V8.42l6.26 3.58Z"
      />
    ),
    TikTok: (
      <path d="M17 1.3c.4 3.4 2.17 5.21 5.45 5.43v3.78a9.56 9.56 0 0 1-5.47-1.66v6.79a7.3 7.3 0 1 1-7.3-7.3l1.2.1v4.03c-.32-.1-.7-.17-1.18-.17a3.38 3.38 0 1 0 3.39 3.36V1.3Z" />
    ),
    // Twitch and Kick marks from Simple Icons (CC0).
    Twitch: (
      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
    ),
    Kick: (
      <path d="M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z" />
    ),
    GitHub: (
      <path
        transform="scale(1.5)"
        d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"
      />
    ),
    Facebook: (
      <path d="M23.5 12A11.5 11.5 0 1 0 10.2 23.36v-8.04H7.29V12h2.91V9.47c0-2.89 1.72-4.48 4.35-4.48 1.27 0 2.59.23 2.59.23v2.84h-1.46c-1.43 0-1.88.88-1.88 1.79V12H17l-.51 3.32H13.8v8.04A11.5 11.5 0 0 0 23.5 12Z" />
    ),
  };
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
      {paths[network]}
    </svg>
  );
}

export function Socials({ lang }: LocaleProps) {
  const active = useBroadcasts();
  const liveLabel = t(lang)("Ao vivo", "Live now");
  return (
    <nav className="socials" aria-label={t(lang)("Redes sociais", "Social media")}>
      {(Object.keys(channels) as Network[]).map((network) => {
        const liveUrl = active.includes(network) ? broadcasts[network] : undefined;
        const label = liveUrl ? network + " · " + liveLabel : network;
        return (
          <a
            href={liveUrl ?? channels[network]}
            key={network}
            data-network={network}
            data-live={liveUrl ? liveLabel : undefined}
            aria-label={label}
            title={liveUrl ? undefined : network}
            target="_blank"
            rel="noopener noreferrer"
          >
            <NetworkIcon network={network} />
          </a>
        );
      })}
    </nav>
  );
}
