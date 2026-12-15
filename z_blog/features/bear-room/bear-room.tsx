"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { usePreferences } from "@/components/site/preferences-provider";
import { ButtonLink } from "@/components/ui/button";
import { bearPlaylistUrl, type BearEpisode } from "./playlist";
import styles from "./bear-room.module.css";

type Direction = -1 | 1;

export default function BearRoom({ episodes }: { episodes: BearEpisode[] }) {
  const { t } = usePreferences();
  const [center, setCenter] = useState(Math.min(2, episodes.length - 1));
  const [hovered, setHovered] = useState<number | null>(null);
  const [direction, setDirection] = useState<Direction | null>(null);
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const drag = useRef<{ id: number; x: number; offset: number; step: number } | null>(null);
  const ignoreClick = useRef(false);
  const cards = useRef(new Map<number, HTMLButtonElement>());
  const queue = useRef<HTMLUListElement>(null);
  const last = episodes.length - 1;
  const clamp = (index: number) => Math.max(0, Math.min(last, index));

  const canAdvance = direction === -1 ? center > 0 : center < last;
  useEffect(() => {
    if (!direction || !canAdvance) return;
    const timer = window.setTimeout(() => {
      setCenter((index) => Math.max(0, Math.min(last, index + direction)));
    }, 440);
    return () => window.clearTimeout(timer);
  }, [center, direction, canAdvance, last]);

  useEffect(() => {
    if (playing === null) return;
    const list = queue.current;
    const selected = list?.children[playing];
    if (!list || !selected || !list.clientHeight) return;
    const listBounds = list.getBoundingClientRect();
    const itemBounds = selected.getBoundingClientRect();
    if (itemBounds.top < listBounds.top) list.scrollTop += itemBounds.top - listBounds.top;
    else if (itemBounds.bottom > listBounds.bottom) list.scrollTop += itemBounds.bottom - listBounds.bottom;
  }, [playing]);

  function move(step: Direction) {
    setHovered(null);
    setCenter((index) => clamp(index + step));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = clamp(center + (event.key === "ArrowLeft" ? -1 : 1));
    setHovered(null);
    setCenter(next);
    window.requestAnimationFrame(() => cards.current.get(next)?.focus({ preventScroll: true }));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const rootFont = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const step = Math.max(4.15 * rootFont, Math.min(window.innerWidth * 0.12, 9.5 * rootFont));
    drag.current = { id: event.pointerId, x: event.clientX, offset: 0, step };
    ignoreClick.current = false;
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const distance = current.x - event.clientX;
    if (!ignoreClick.current && Math.abs(distance) < 8) return;
    if (!ignoreClick.current) {
      event.currentTarget.setPointerCapture(current.id);
      ignoreClick.current = true;
      setHovered(null);
    }
    current.offset = Math.max(-center, Math.min(last - center, distance / current.step));
    setDragOffset(current.offset);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    if (ignoreClick.current && event.type !== "pointercancel") {
      setCenter(clamp(center + Math.round(current.offset)));
    }
    drag.current = null;
    setDragOffset(null);
  }

  function play(index: number, pointerClick: boolean) {
    if (pointerClick && ignoreClick.current) return;
    setCenter(index);
    setHovered(null);
    setPlaying(index);
  }

  const active = playing === null ? null : episodes[playing];
  const viewedCenter = center + (dragOffset ?? 0);
  return (
    <div className={styles.room}>
      <header className={styles.header}>
        <ButtonLink href="/" variant="ghost" size="sm">
          <ArrowLeft size={16} aria-hidden />
          {t({ zh: "返回首页", en: "Home" })}
        </ButtonLink>
        <h1>{t({ zh: "小熊情绪疗愈室", en: "Little Bear’s Feelings Room" })}</h1>
        <p>{t({ zh: "挑一个故事，给自己的感受留一点空间。", en: "Pick a story and make a little room for how you feel." })}</p>
      </header>

      <section aria-labelledby="bear-episodes" className={styles.directory}>
        <div className={styles.directoryHeading}>
          <h2 id="bear-episodes">{t({ zh: "故事目录", en: "Story collection" })}</h2>
          <span>{t({ zh: `${episodes.length} 支视频`, en: `${episodes.length} videos` })}</span>
        </div>
        <div className={styles.carousel}>
          <button type="button" className={`${styles.arrow} ${styles.previous}`} disabled={center === 0}
            aria-label={t({ zh: "上一支视频", en: "Previous video" })} onClick={() => move(-1)}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setDirection(-1); }}
            onPointerLeave={() => setDirection(null)}>
            <ChevronLeft aria-hidden />
          </button>
          <div className={styles.stage} data-dragging={dragOffset !== null}
            onKeyDown={onKeyDown} onPointerDown={startDrag} onPointerMove={moveDrag}
            onPointerUp={endDrag} onPointerCancel={endDrag} onPointerLeave={(event) => {
              setHovered(null);
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) endDrag(event);
            }}>
            {episodes.map((episode, index) => {
              const offset = index - viewedCenter;
              const distance = Math.abs(offset);
              if (distance > 4.5) return null;
              const isHovered = hovered === index && dragOffset === null;
              const isCentered = index === center;
              const size = isHovered ? 1.085 : Math.max(0.57, 1 - distance * 0.12);
              const cardStyle = {
                "--offset": offset,
                "--scale": size,
                "--tilt": `${isHovered ? 0 : -Math.sign(offset) * Math.min(44, distance * 20)}deg`,
                "--opacity": isHovered ? 1 : Math.max(0.44, 1 - distance * 0.145),
                zIndex: isHovered ? 20 : 10 - Math.round(distance * 2),
              } as CSSProperties;
              return (
                <button key={episode.id} type="button" className={styles.cover} style={cardStyle}
                  ref={(element) => { if (element) cards.current.set(index, element); else cards.current.delete(index); }}
                  tabIndex={isCentered ? 0 : -1} aria-pressed={playing === index} aria-label={episode.title}
                  data-centered={isCentered} onClick={(event) => play(index, event.detail > 0)}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse" && !drag.current) setHovered(index); }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- Thumbnails are hosted by YouTube. */}
                  <img src={`https://i.ytimg.com/vi/${episode.id}/hqdefault.jpg`} alt="" draggable={false} />
                  <span className={styles.coverPlay}><Play size={19} fill="currentColor" aria-hidden /></span>
                </button>
              );
            })}
          </div>
          <button type="button" className={`${styles.arrow} ${styles.next}`} disabled={center === last}
            aria-label={t({ zh: "下一支视频", en: "Next video" })} onClick={() => move(1)}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setDirection(1); }}
            onPointerLeave={() => setDirection(null)}>
            <ChevronRight aria-hidden />
          </button>
        </div>
        <p className={styles.current} aria-live="polite">{episodes[hovered ?? center]?.title}</p>
      </section>

      <div className={styles.watchArea}>
        <section className={styles.viewer} aria-label={t({ zh: "视频播放器", en: "Video player" })}>
          {active ? (
            <>
              <h2>{active.title}</h2>
              <iframe key={active.id} className={styles.player} title={active.title}
                src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&playsinline=1&rel=0`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin" />
            </>
          ) : (
            <p className={styles.prompt}>
              <Play size={18} aria-hidden />
              {t({ zh: "选一张缩略图，开始播放故事。", en: "Choose a thumbnail to play a story." })}
            </p>
          )}
          <a className={styles.youtube} href={bearPlaylistUrl} target="_blank" rel="noreferrer">
            {t({ zh: "在 YouTube 查看歌单", en: "View playlist on YouTube" })} <ArrowUpRight size={15} aria-hidden />
          </a>
        </section>

        <aside className={styles.queue} aria-labelledby="bear-queue-title">
          <div className={styles.queueHeading}>
            <h2 id="bear-queue-title">{t({ zh: "播放列表", en: "Playlist" })}</h2>
            <span>{t({ zh: `${episodes.length} 支视频`, en: `${episodes.length} videos` })}</span>
          </div>
          <ul className={styles.queueList} ref={queue}>
            {episodes.map((episode, index) => (
              <li key={episode.id}>
                <button type="button" className={styles.queueItem} aria-pressed={playing === index}
                  onClick={() => play(index, false)}>
                  <span className={styles.queueThumbnail}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- Thumbnails are hosted by YouTube. */}
                    <img src={`https://i.ytimg.com/vi/${episode.id}/hqdefault.jpg`} alt="" loading="lazy" />
                    {playing === index && <Play size={16} fill="currentColor" aria-hidden className={styles.queuePlay} />}
                  </span>
                  <span>{episode.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
