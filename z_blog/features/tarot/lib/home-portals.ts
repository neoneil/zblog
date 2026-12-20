import { siteImage } from "@/lib/site-images";
import { getProduct, productHref } from "@/features/services/lib/catalog";
import { tarotCollections } from "./entry-catalog";

const email = getProduct("personal-tarot-email");
const voice = getProduct("tarot-reading");
const course = getProduct("tarot-course");
if (!email || !voice || !course)
  throw new Error(
    "The tarot home entries require the existing email, voice, and course products.",
  );

export const tarotHomePortals = [
  {
    id: "online",
    title: tarotCollections.readings.title,
    description: {
      zh: "七十八张命运之镜，映照心灵深处的答案，即时解读，快速指引。",
      en: "Instant insight · Clear guidance",
    },
    image: siteImage("home-tarot-online"),
    href: tarotCollections.readings.href,
    action: { zh: "立即测算", en: "Start reading" },
  },
  {
    id: "email",
    title: email.title,
    description: email.intro,
    image: siteImage("home-tarot-email"),
    href: productHref(email),
    action: { zh: "邮件咨询", en: "Email reading" },
  },
  {
    id: "voice",
    title: voice.title,
    description: voice.intro,
    image: siteImage("home-tarot-voice"),
    href: productHref(voice),
    action: { zh: "立即预约", en: "View consultation" },
  },
  {
    id: "course",
    title: course.title,
    description: course.intro,
    image: siteImage("home-tarot-course"),
    href: productHref(course),
    action: { zh: "了解课程", en: "Explore courses" },
  },
];
