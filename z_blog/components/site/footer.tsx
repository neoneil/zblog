import { MessageCircle, Phone } from "lucide-react";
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

const phone = "0413 683 877";
const internationalPhone = "+61413683877";
const whatsApp = "https://wa.me/61413683877";

function FooterContact() {
  const contactLink = "underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-[var(--ring)]";
  const socialLink = "inline-flex size-10 items-center justify-center rounded-md hover:bg-[var(--primary-soft)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]";

  return (
    <section aria-labelledby="footer-contact-details" className="space-y-4 text-sm leading-6 text-[var(--text-soft)]">
      <div>
        <h3 id="footer-contact-details" className="font-semibold text-[var(--heading)]">
          <LocalizedText copy={{ en: "Contact:", zh: "联系方式" }} />
        </h3>
        <ul>
          <li>WhatsApp: <a href={whatsApp} className={contactLink}>{phone}</a></li>
          <li>
            <a href={`tel:${internationalPhone}`} className={contactLink}><LocalizedText copy={{ en: "Call", zh: "电话" }} /></a>
            {" / "}
            <a href={`sms:${internationalPhone}`} className={contactLink}><LocalizedText copy={{ en: "SMS", zh: "短信" }} /></a>
            {": "}
            <a href={`tel:${internationalPhone}`} className={contactLink}>{phone}</a>
          </li>
          <li><LocalizedText copy={{ en: "Email:", zh: "邮箱" }} /> <a href="mailto:info@nadiarise.com" className={contactLink}>info@nadiarise.com</a></li>
        </ul>
      </div>
      <div className="flex items-center gap-2">
        <span className="inline-flex size-10 items-center justify-center" role="img" aria-label="Instagram">
          <svg aria-hidden="true" className="size-7 text-[#d9469d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <a href="https://www.youtube.com/@Stellarnests" className={socialLink} aria-label="YouTube">
          <svg aria-hidden="true" className="size-8 text-[#ff3636]" viewBox="0 0 24 24">
            <rect x="1" y="4" width="22" height="16" rx="4" fill="currentColor" />
            <path d="M10 8.5v7l6-3.5z" fill="white" />
          </svg>
        </a>
        <a href={whatsApp} className={`${socialLink} relative text-[#25d366]`} aria-label="WhatsApp">
          <MessageCircle aria-hidden="true" className="size-8" />
          <Phone aria-hidden="true" className="absolute size-3.5" />
        </a>
      </div>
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
