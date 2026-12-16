import { ArrowUpRight } from "lucide-react";
import { NetworkIcon } from "./Brand";
import { channels, labels, t, type LocaleProps } from "./data";
import styles from "./GitHubProjects.module.css";

const external = { target: "_blank", rel: "noopener noreferrer" };

function ProjectArt({ icon, camera }: { icon: string; camera: boolean }) {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg viewBox="0 0 640 220" fill="none" stroke="currentColor">
        {camera ? (
          <>
            <g opacity=".32">
              <path d="M75 110h490M320 10v200M208 32v156M432 32v156" strokeDasharray="3 6" />
              <rect x="139" y="33" width="362" height="154" rx="14" />
              <rect x="253" y="7" width="134" height="206" rx="13" />
            </g>
            <path
              strokeWidth="2.5"
              strokeLinecap="round"
              d="M139 60V47q0-14 14-14h14m306 0h14q14 0 14 14v13m0 100v13q0 14-14 14h-14m-306 0h-14q-14 0-14-14v-13"
            />
            <circle cx="166" cy="58" r="4" fill="currentColor" />
          </>
        ) : (
          <>
            <path d="M0 50h640M0 170h640" strokeDasharray="1 9" strokeWidth="9" opacity=".4" />
            <path d="M0 110h640" opacity=".28" />
            <path
              d={Array.from({ length: 128 }, (_, i) => {
                const peak = Math.round(
                  3 + 41 * Math.abs(Math.sin(i * 0.083) * Math.cos(i * 0.35) * Math.cos(i * 1.53)),
                );
                return "M" + (i * 5 + 2.5) + " " + (110 - peak) + "v" + 2 * peak;
              }).join("")}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity=".72"
            />
            <path d="M458 40v140" strokeWidth="1.5" />
            <path d="M452 33h12v8l-6 6-6-6Z" fill="currentColor" />
          </>
        )}
      </svg>
      <img
        src={icon}
        srcSet={camera ? "/images/dailyvlog-camera.webp 1x" : undefined}
        className={camera ? styles.camera : undefined}
        width="120"
        height="120"
        alt=""
      />
    </div>
  );
}

export function GitHubProjects({ lang }: LocaleProps) {
  const tr = t(lang);
  const projects = [
    {
      name: "DailyVlog",
      icon: "/images/dailyvlog.png",
      stack: ["iOS 17+", "Swift", "AVFoundation"],
      description: tr(
        "Grave em horizontal e vertical simultaneamente no iPhone. Uma única gravação, dois formatos sincronizados para YouTube, TikTok, Reels e Shorts.",
        "Record in landscape and portrait at the same time on iPhone. One recording, two synced formats for YouTube, TikTok, Reels and Shorts.",
      ),
    },
    {
      name: "TurboCut",
      icon: "/images/turbocut.svg",
      stack: ["Python", "FFmpeg", "OBS"],
      description: tr(
        "Transforme lives e gravações em vídeos verticais prontos para as redes sociais, com cortes automáticos, títulos e legendas animadas.",
        "Turn live streams and recordings into vertical videos ready for social media, with automatic cuts, titles and animated captions.",
      ),
    },
  ];
  return (
    <>
      <div className={styles.heading}>
        <div>
          <p className="eyebrow">{tr("Código aberto", "Open source")}</p>
          <h1>
            {labels(lang).projects}
            <b>.</b>
          </h1>
        </div>
        <a
          className="btn secondary"
          href={channels.GitHub}
          {...external}
          aria-label={tr("Meu GitHub", "My GitHub") + " @trydavidqix"}
        >
          <NetworkIcon network="GitHub" /> @trydavidqix <ArrowUpRight size={17} />
        </a>
      </div>
      <div className={styles.grid}>
        {projects.map(({ name, icon, stack, description }) => (
          <article className={styles.project} key={name}>
            <ProjectArt icon={icon} camera={name === "DailyVlog"} />
            <div className={styles.info}>
              <h2>{name}</h2>
              <p>{description}</p>
              <ul>
                {stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a className="text-link" href={channels.GitHub + "/" + name} {...external}>
                <NetworkIcon network="GitHub" />
                {tr("Ver no GitHub", "View on GitHub")}
                <span className="sr-only"> · {name}</span>
                <ArrowUpRight size={18} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
