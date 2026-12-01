export const astrologyCollections = {
  email: {
    title: { zh: "占星师星盘专属邮件解读", en: "Personal Astrology Readings by Email" },
    description: { zh: "选择适合你的星盘主题，接收占星师为你撰写的专属解读。", en: "Choose a birth chart topic for a personalised written reading from an astrologer." },
    slugs: Array.from({ length: 15 }, (_, index) =>
      `digital-00000000-0000-4000-8001-${String(index + 1).padStart(12, "0")}`),
  },
  voice: {
    title: { zh: "占星师星盘在线语音咨询", en: "Live Astrology Consultations" },
    description: { zh: "与占星师一对一语音交流，从本命盘解读到个人运势预测。", en: "Speak one-on-one with an astrologer about your birth chart or the months ahead." },
    slugs: [
      "natal-chart-interpretation-masterclass",
      "digital-00000000-0000-4000-8000-000000000001",
      "digital-00000000-0000-4000-8000-000000000002",
      "digital-00000000-0000-4000-8000-000000000003",
      "digital-00000000-0000-4000-8000-000000000004",
      "digital-00000000-0000-4000-8000-000000000006",
      "digital-00000000-0000-4000-8000-000000000005",
    ],
  },
};
