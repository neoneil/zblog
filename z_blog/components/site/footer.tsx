import { Mail, MessageCircle, MessagesSquare, Phone } from "lucide-react";
import policies from "@/features/policies/content.json";
import Container from "./container";
import FooterNavigation from "./footer-navigation";
import { LocalizedText } from "./preferences-provider";
import { siteCopy } from "@/lib/i18n/copy";

const featuredPolicySlugs = [
  "stars-credit-policy",
  "privacy-policy",
  "disclaimer",
  "membership-policy",
  "refund-cancellation-policy",
];

const featuredPolicies = featuredPolicySlugs.flatMap((slug) => {
  const policy = policies.find((entry) => entry.slug === slug);
  return policy ? [{ slug, title: policy.title }] : [];
});

const iconClass = "size-5 shrink-0";
const svgProps = {
  "aria-hidden": true,
  className: iconClass,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const contacts = [
  {
    label: { zh: "YouTube", en: "YouTube" },
    value: "youtube.com/@Stellarnests",
    href: "https://www.youtube.com/@Stellarnests",
    icon: <svg {...svgProps}><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3Z" /></svg>,
  },
  {
    label: { zh: "Facebook", en: "Facebook" },
    value: "facebook.com/share/1dQiWLLjcF",
    href: "https://www.facebook.com/share/1dQiWLLjcF/",
    icon: <svg {...svgProps}><path d="M14 21v-8h3l.5-3H14V8c0-1 .5-2 2-2h2V3h-3c-3 0-5 2-5 5v2H7v3h3v8" /></svg>,
  },
  {
    label: { zh: "微信号", en: "WeChat" },
    value: "stellarnests",
    showValue: true,
    icon: <MessagesSquare aria-hidden="true" className={iconClass} strokeWidth={1.7} />,
  },
  {
    label: { zh: "Instagram", en: "Instagram" },
    value: "stellarnests777",
    href: "https://www.instagram.com/stellarnests777/",
    icon: <svg {...svgProps}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>,
  },
  {
    label: { zh: "WhatsApp", en: "WhatsApp" },
    value: "+61 414016111",
    href: "https://wa.me/61414016111",
    icon: <span aria-hidden="true" className="relative grid size-5 place-items-center"><MessageCircle className={iconClass} strokeWidth={1.7} /><Phone className="absolute size-2.5" strokeWidth={1.7} /></span>,
  },
  {
    label: { zh: "邮箱", en: "Email" },
    value: "stellarnests777@gmail.com",
    showValue: true,
    href: "mailto:stellarnests777@gmail.com",
    icon: <Mail aria-hidden="true" className={iconClass} strokeWidth={1.7} />,
  },
];

function FooterContact() {
  return (
    <section aria-labelledby="footer-contact-details" className="w-full max-w-5xl text-sm text-[var(--text-soft)]">
      <h3 id="footer-contact-details" className="mb-3 font-semibold text-[var(--heading)]">
        <LocalizedText copy={{ en: "Contact", zh: "联系方式" }} />
      </h3>
      <ul className="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {contacts.map(({ label, value, showValue, href, icon }) => {
          const contact = (
            <>
              <span className="grid size-9 shrink-0 place-items-center rounded-md border border-[var(--border)] text-[var(--heading)] group-hover:border-[var(--primary)]">
                {icon}
              </span>
              <span className="min-w-0">
                <span className="block font-medium text-[var(--heading)]"><LocalizedText copy={label} /></span>
                {showValue && <span className="block break-words underline-offset-4 group-hover:underline">{value}</span>}
              </span>
            </>
          );
          return (
            <li key={label.en} className="min-w-0">
              {href ? (
                <a href={href} className="group flex h-full items-center gap-3 rounded-md px-1.5 py-2 transition-colors hover:bg-[var(--primary-soft)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]">
                  {contact}
                </a>
              ) : (
                <div className="flex h-full items-center gap-3 px-1.5 py-2">{contact}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--card-muted)] shadow-[var(--shadow-md)] backdrop-blur-xl">
      <Container>
        <div className="py-10 sm:py-12">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[var(--text)]">
              <LocalizedText copy={siteCopy.brand} />
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-[var(--subtitle-ink)]">
              <LocalizedText copy={siteCopy.footerDescription} />
            </p>
          </div>
          <FooterNavigation policies={featuredPolicies} />
          <div className="mt-10 border-t border-[var(--border)] pt-6">
            <FooterContact />
          </div>
          <div className="mt-6 text-sm text-[var(--text-faint)]">
            <p>
              © 2026 <LocalizedText copy={siteCopy.brand} />.{" "}
              <LocalizedText copy={siteCopy.footerRights} />
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
