"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePreferences } from "@/components/site/preferences-provider";
import glowStyles from "@/components/site/navigation-link.module.css";
import { aboutUsContent } from "../aboutus-content";
import styles from "./about-us-page.module.css";

export function AboutExperiences({ showHeadingAndInvitation = false }: { showHeadingAndInvitation?: boolean }) {
  const { t } = usePreferences();
  const { moreTitle, moreIntroduction, experiences, invitation } = aboutUsContent.purpose;

  return (
    <div className={styles.experiences}>
      {showHeadingAndInvitation && <h3>{t(moreTitle)}</h3>}
      <p>{t(moreIntroduction)}</p>
      <ul>
        {experiences.map(({ copy, href }) => (
          <li key={href}>
            <Link className={glowStyles.link} href={href}>
              <span>{t(copy)}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {showHeadingAndInvitation && <p>{t(invitation)}</p>}
    </div>
  );
}
