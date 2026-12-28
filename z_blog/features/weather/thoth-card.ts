const majors: Record<string, [string, string, string]> = {
  "The Fool": ["0-the-fool", "愚人", "The Fool"],
  "The Magician": ["1-the-magus", "魔术师", "The Magus"],
  "The High Priestess": ["2-the-high-priestess", "女祭司", "The High Priestess"],
  "The Empress": ["3-the-empress", "女皇", "The Empress"],
  "The Emperor": ["4-the-emperor", "皇帝", "The Emperor"],
  "The Hierophant": ["5-the-hierophant", "教皇", "The Hierophant"],
  "The Lovers": ["6-the-lovers", "恋人", "The Lovers"],
  "The Chariot": ["7-the-chariot", "战车", "The Chariot"],
  Justice: ["8-adjustment", "调整", "Adjustment"],
  "The Hermit": ["9-the-hermit", "隐士", "The Hermit"],
  "Wheel of Fortune": ["10-fortune", "命运之轮", "Fortune"],
  Strength: ["11-lust", "欲望", "Lust"],
  "The Hanged Man": ["12-the-hanged-man", "倒吊人", "The Hanged Man"],
  Death: ["13-death", "死神", "Death"],
  Temperance: ["14-art", "艺术", "Art"],
  "The Devil": ["15-the-devil", "恶魔", "The Devil"],
  "The Tower": ["16-the-tower", "高塔", "The Tower"],
  "The Star": ["17-the-star", "星星", "The Star"],
  "The Moon": ["18-the-moon", "月亮", "The Moon"],
  "The Sun": ["19-the-sun", "太阳", "The Sun"],
  Judgement: ["20-the-aeon", "新纪元", "The Aeon"],
  "The World": ["21-the-universe", "宇宙", "The Universe"],
};

const suits: Record<string, [string, string]> = {
  Cups: ["Cups", "圣杯"], Swords: ["Swords", "宝剑"], Wands: ["Wands", "权杖"], Pentacles: ["Disks", "圆盘"],
};
const ranks: Record<string, [string, string]> = {
  Ace: ["Ace", "一"], Two: ["Two", "二"], Three: ["Three", "三"], Four: ["Four", "四"],
  Five: ["Five", "五"], Six: ["Six", "六"], Seven: ["Seven", "七"], Eight: ["Eight", "八"],
  Nine: ["Nine", "九"], Ten: ["Ten", "十"], Page: ["Princess", "公主"], Knight: ["Prince", "王子"],
  Queen: ["Queen", "王后"], King: ["Knight", "骑士"],
};

export function thothForWeatherCard(riderWaiteName: string) {
  const major = majors[riderWaiteName];
  if (major) {
    const [id, zh, en] = major;
    return { id, zh, en };
  }
  const [rankName, suitName] = riderWaiteName.split(" of ");
  const rank = ranks[rankName];
  const suit = suits[suitName];
  if (!rank || !suit) return null;
  const [rankEn, rankZh] = rank;
  const [suitEn, suitZh] = suit;
  return { id: `${rankEn.toLowerCase()}-of-${suitEn.toLowerCase()}`, zh: suitZh + rankZh, en: `${rankEn} of ${suitEn}` };
}
