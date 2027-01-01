"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePreferences } from "./preferences-provider";
import { siteNavigation, type NavigationLink } from "./navigation-data";
import styles from "./site-navigation.module.css";
import glowStyles from "./navigation-link.module.css";

function NestedNavigation({ link, mobile, onNavigate }: {
  link: NavigationLink;
  mobile: boolean;
  onNavigate: () => void;
}) {
  const { t, language } = usePreferences();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const id = useId();
  const panel = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <li className={styles.branch}
      onMouseEnter={() => { if (!mobile) setOpen(true); }}
      onMouseLeave={(event) => { if (!mobile && !event.currentTarget.contains(document.activeElement)) setOpen(false); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        } else if (event.key === "ArrowRight" && !panel.current?.contains(event.target as Node)) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(true);
          requestAnimationFrame(() => panel.current?.querySelector("a")?.focus());
        }
      }}>
      <div className={styles.branchRow}>
        <Link href={link.href} className={glowStyles.link} aria-current={pathname === link.href ? "page" : undefined} onClick={onNavigate}>{t(link.label)}</Link>
        <button ref={trigger} type="button" className={styles.branchTrigger} aria-expanded={open} aria-controls={id}
          aria-label={t({ zh: `展开${link.label.zh}子菜单`, en: `Toggle ${link.label.en} submenu` })}
          onClick={() => setOpen(!open)}>
          {mobile ? <ChevronDown size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
        </button>
      </div>
      <ul id={id} ref={panel} className={styles.subpanel} hidden={!open} aria-label={t(link.label)}>
        {link.children?.map((child) => child.children ? (
          <NestedNavigation key={child.href} link={child} mobile={mobile} onNavigate={onNavigate} />
        ) : (
          <li key={child.href}>
            <Link className={glowStyles.link} href={child.localizedQuery ? `${child.href}?lang=${language}` : child.href}
              aria-current={pathname === child.href ? "page" : undefined} onClick={onNavigate}>{t(child.label)}</Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

export default function SiteNavigation({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const { t, language } = usePreferences();
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const prefix = mobile ? "site-nav-mobile" : "site-nav-desktop";
  const pathname = usePathname();
  const navigate = () => { setOpen(null); onNavigate?.(); };

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.querySelector(`[data-nav-group="${open}"]`)?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return <nav ref={root} className={mobile ? styles.mobile : styles.desktop} aria-label={t({ en: "Main navigation", zh: "主导航" })}>
    <ul className={styles.items}>
      {siteNavigation.map(entry => <li key={entry.id} className={styles.item} data-nav-group={entry.id}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(current => current === entry.id ? null : current); }}
        onKeyDown={event => {
          if (event.key === "Escape" && open === entry.id) {
            event.preventDefault(); setOpen(null);
            event.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();
          }
        }}>
        {entry.children ? <>
          <Button type="button" variant="ghost" className={`${styles.trigger} ${glowStyles.link}`} aria-expanded={open === entry.id} aria-controls={`${prefix}-${entry.id}`}
            onClick={() => setOpen(open === entry.id ? null : entry.id)}
            onKeyDown={event => {
              if (event.key === "ArrowDown") {
                event.preventDefault(); setOpen(entry.id);
                const button = event.currentTarget;
                requestAnimationFrame(() => button.parentElement?.querySelector<HTMLAnchorElement>("ul a")?.focus());
              }
            }}>
            <span>{t(entry.navbarLabel ?? entry.label)}</span><ChevronDown size={13} aria-hidden="true" className={open === entry.id ? styles.chevronOpen : ""} />
          </Button>
          <ul id={`${prefix}-${entry.id}`} hidden={open !== entry.id} className={`${styles.panel} ${entry.children.some((child) => child.children) ? styles.panelWithBranches : ""}`} aria-label={t(entry.navbarLabel ?? entry.label)}
            onKeyDown={event => {
              if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a")).filter((link) => !link.closest("ul[hidden]"));
              const index = links.indexOf(document.activeElement as HTMLAnchorElement);
              const target = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
              links[target]?.focus();
            }}>
            {entry.children.map(child => child.children ? (
              open === entry.id && <NestedNavigation key={child.href} link={child} mobile={mobile} onNavigate={navigate} />
            ) : <li key={child.href}><Link className={glowStyles.link} href={child.localizedQuery ? `${child.href}?lang=${language}` : child.href}
              onClick={navigate}>{t(child.label)}</Link></li>)}
          </ul>
        </> : <Link className={`${styles.link} ${glowStyles.link}`} href={entry.href!} aria-current={pathname === entry.href ? "page" : undefined} onClick={navigate}>{t(entry.navbarLabel ?? entry.label)}</Link>}
      </li>)}
    </ul>
  </nav>;
}
