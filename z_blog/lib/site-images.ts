export const siteImages = {
  "salons": { id: "736ae72af248e489f2f5960b", width: 1254, height: 1254 },
  "about": { id: "40247f2c887a685ec654924d", width: 1983, height: 793 },
  "astrology": { id: "8d26a764286f6cbeeefa6d73", width: 1536, height: 1024 },
  "cinema-astrology": { id: "f9eeb94488840d2b6cfbe5b1", width: 1536, height: 1024 },
  "astrology-study": { id: "6f23808038c1bf4408992d5c", width: 1254, height: 1254 },
  "synastry": { id: "b3e1aa882e534175cbc46ed5", width: 1536, height: 1024 },
  "tarot-readings": { id: "803cf2665a0fabb22f276498", width: 1536, height: 1024 },
  "tarot-voice": { id: "f718b79d620257ca41f94c4f", width: 1536, height: 1024 },
  "tarot-email": { id: "797693fbb360bba9d32076d0", width: 1536, height: 1024 },
  "tarot-study": { id: "f279989f1bcd4a56932acfcf", width: 1254, height: 1254 },
  "tarot-library": { id: "bb8c5ac4b1ee4fe2aebcd71d", width: 1672, height: 941 },
  "shop-hero": { id: "208b69719d8e3fa4472b6600", width: 1983, height: 793 },
  "shop": { id: "8cb5da7a7ceab74e46b1db45", width: 1536, height: 1024 },
  "cinema": { id: "acabe63021f472e1285b843f", width: 1536, height: 1024 },
  "chart-voice": { id: "e3251a791c0197d2d174d5a4", width: 1254, height: 1254 },
  "contact": { id: "de50db78b9eccaa1feb99bf5", width: 1536, height: 1024 },
  "celestial-hero": { id: "0857e3549e4498bdb3a15bbf", width: 1983, height: 793 },
  "celestial": { id: "da52099ecb89b5ace01a0ec0", width: 1672, height: 941 },
  "stellar-chart": { id: "2cc57b5c4202c835bc368a96", width: 1536, height: 1024 },
  "newsletter": { id: "1b99cf5ead8a6c0900c834e1", width: 1536, height: 1024 },
  "community": { id: "d45199d037d0bcce4a5e4f9e", width: 1536, height: 1024 },
  "community-hero": { id: "8ace2fde00b399f17717cc5d", width: 1983, height: 793 },
  "natal-chart": { id: "d930302c8e8c47e7457e0d7f", width: 1536, height: 1024 },
  "tree-of-life": { id: "e4b592ea72fc5f87b37a76c2", width: 1536, height: 1024 },
  "numerology": { id: "fbebbdbfe37dc529ab48fd8a", width: 1536, height: 1024 },
  "apple-tree-hero": { id: "9fd655ef1f8a6216658d76a6", width: 1983, height: 793 },
  "archive": { id: "b124c5915052d7afd325c606", width: 1672, height: 941 },
  "esoteric-library": { id: "ce4aa40f854c16e6f0b6824d", width: 1536, height: 1024 },
  "cinema-thoth": { id: "79ef9f5f4a6c89c16a165cdd", width: 1536, height: 1024 },
  "thoth-wisdom": { id: "ab1859c3ff804fb206dfab6b", width: 1672, height: 941 },
  "cinema-waite": { id: "999eedbba85bf80c40c84115", width: 1536, height: 1024 },
} as const;

export type SiteImageName = keyof typeof siteImages;

export function siteImage(name: SiteImageName) {
  return `/api/site-images/${siteImages[name].id}`;
}
