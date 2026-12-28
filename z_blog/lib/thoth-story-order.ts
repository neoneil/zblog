// Editorial order in the Little Bear series, which differs from the Thoth deck order.
const majorArcana = [
  "0-the-fool", "1-the-magus", "2-the-high-priestess", "4-the-emperor", "3-the-empress", "5-the-hierophant",
  "6-the-lovers", "7-the-chariot", "8-adjustment", "9-the-hermit", "10-fortune", "11-lust",
  "12-the-hanged-man", "13-death", "14-art", "15-the-devil", "16-the-tower", "17-the-star",
  "18-the-moon", "19-the-sun", "20-the-aeon", "21-the-universe",
];
const courtAndTwoOfDisks = [
  "knight-of-swords", "two-of-disks", "queen-of-swords", "princess-of-swords", "prince-of-swords",
  "knight-of-disks", "princess-of-disks", "queen-of-disks", "prince-of-disks",
  "queen-of-wands", "princess-of-wands", "knight-of-wands", "prince-of-wands",
  "knight-of-cups", "princess-of-cups", "queen-of-cups", "prince-of-cups",
];
const ranks = ["ace", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const numberedCards = ["disks", "swords", "cups", "wands"].flatMap((suit) =>
  ranks.filter((rank) => suit !== "disks" || rank !== "two").map((rank) => `${rank}-of-${suit}`),
);
const storyOrder = new Map([...majorArcana, ...courtAndTwoOfDisks, ...numberedCards]
  .map((cardId, index) => [cardId, index + 1]));

export function thothStoryOrder(cardId: string) {
  return storyOrder.get(cardId);
}
