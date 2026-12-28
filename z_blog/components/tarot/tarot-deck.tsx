"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import styles from "./tarot-experience.module.css";
import TarotSparkBurst from "./tarot-spark-burst";
import type { TarotStage } from "./tarot-stage";

type TarotDeckProps<Card> = {
  cards: Card[];
  idleCards?: Card[];
  cardBack?: { src: string; width: number; height: number };
  cardLabel?: (position: number) => string;
  disabled?: boolean;
  stage: TarotStage;
  selectedIds: string[];
  onSelectCard: (card: Card, position: number) => void;
};

export const experienceCardBack = "/tarot-experience/card-back.webp";

export default function TarotDeck<Card extends { id: string }>({
  cards, idleCards = cards, cardBack, cardLabel, disabled, stage, selectedIds, onSelectCard,
}: TarotDeckProps<Card>) {
  const reducedMotion = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const idle = stage === "idle";
  const animateShuffle = stage === "shuffling" && !reducedMotion;
  const finished = stage === "gathering" || stage === "ready" || stage === "revealing" || stage === "awaiting-reading" || stage === "reading" || stage === "done";
  const visibleCards = idle ? idleCards : cards;

  useEffect(() => {
    const element = viewport.current;
    if (element) element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
  }, [stage]);

  return <div ref={viewport} className={styles.deckViewport} aria-hidden={finished}
    data-idle={idle} data-finished={finished}
    aria-label={idle ? "塔罗牌阵" : "选择塔罗牌 / Select tarot cards"}>
    <motion.div className={styles.wheel}
      animate={{ rotate: animateShuffle ? [0, -360] : 0, opacity: finished ? 0 : 1 }}
      transition={{ rotate: animateShuffle ? { duration: 6, ease: "linear", repeat: Infinity } : { duration: 0 }, opacity: { duration: 0.6 } }}>
      {visibleCards.map((card, index) => {
        const angle = (index / Math.max(visibleCards.length - 1, 1) - 0.5) * 116;
        const selected = selectedIds.includes(card.id);
        return <motion.div key={card.id} className={styles.axis}
          initial={{ rotate: idle ? angle : 0 }}
          animate={{ rotate: animateShuffle ? [angle, -60, angle, angle] : angle }}
          transition={animateShuffle ? {
            duration: 6, times: [0, 0.25, 0.72, 1], repeat: Infinity,
            ease: [0.3, 0, 0.14, 1], delay: index * 0.009,
          } : { duration: reducedMotion ? 0 : 1.5, delay: index * 0.012, ease: [0.3, 0, 0.14, 1] }}
          style={{ zIndex: selected ? visibleCards.length + index + 1 : index + 1 }}>
          {selected && <TarotSparkBurst seed={index} />}
          {!selected && <motion.button type="button"
            layoutId={idle ? undefined : `tarot-card-${card.id}`}
            className={styles.deckCard}
            style={cardBack ? { aspectRatio: `${cardBack.width} / ${cardBack.height}` } : undefined}
            disabled={disabled || stage !== "selecting"}
            aria-label={cardLabel?.(index) ?? `选择第 ${index + 1} 张牌`}
            onClick={() => onSelectCard(card, index)}
            whileHover={stage === "selecting" ? { y: -22, scale: 1.035 } : undefined}
            whileFocus={stage === "selecting" ? { y: -22, scale: 1.035 } : undefined}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0 : 0.35 }}>
            <Image src={cardBack?.src ?? experienceCardBack} alt="" fill
              sizes="(max-width: 640px) 110px, 136px" className={styles.cardImage} />
            <span className={styles.cardGlare} />
          </motion.button>}
        </motion.div>;
      })}
    </motion.div>
  </div>;
}
