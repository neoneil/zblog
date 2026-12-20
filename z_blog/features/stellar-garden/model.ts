export const gardenReportPrefix = "stellar-garden-v1\n";
export const reportSections = [
  { key: "symbolism", zh: "象征解读", en: "Symbolic reading" },
  { key: "shadow", zh: "阴影探索", en: "Shadow exploration" },
  { key: "task", zh: "成长任务", en: "Growth practice" },
  { key: "message", zh: "苹果寄语", en: "Apple message" },
] as const;

export type GardenReport = Record<(typeof reportSections)[number]["key"], string> & {
  weather: { id: number; zh: string; en: string };
  thoth: { id: string; zh: string; en: string };
};

export function readGardenReport(value: string | null): GardenReport | null {
  if (!value?.startsWith(gardenReportPrefix)) return null;
  try {
    const report = JSON.parse(value.slice(gardenReportPrefix.length)) as GardenReport;
    return reportSections.every(({ key }) => typeof report[key] === "string" && report[key].trim())
      && report.weather?.zh && report.weather?.en && report.thoth?.zh && report.thoth?.en ? report : null;
  } catch {
    return null;
  }
}

export const stages = [
  ["种子", "Seed"], ["扎根", "Root"], ["发芽", "Sprout"], ["长叶", "Leaf"],
  ["开花", "Blossom"], ["青果", "Green apple"], ["成熟", "Ripe apple"], ["星辰之果", "Stellar apple"],
] as const;

export const practices = [
  ["读完解读后，哪句话让你停了下来？", "What made you pause in the reading?"],
  ["这次你对自己有了什么新的认识？", "What did you notice about yourself?"],
  ["你选择开展哪一项成长任务？", "Which growth practice did you choose?"],
  ["实践时，你遇到了怎样的感受或阻力？", "What did you feel or encounter during the practice?"],
  ["记录一次具体行动，以及它带来的变化。", "Record one action and what changed."],
  ["这次探索如何改变你看待原问题的方式？", "How has your view of the original question changed?"],
  ["写一句你想留给未来自己的话。", "Write one line for your future self."],
] as const;

export const seedNames = [
  ["自我", "Identity"], ["心灵", "Emotion"], ["智慧", "Wisdom"], ["爱与价值", "Love & Value"],
  ["勇气", "Courage"], ["丰盛", "Abundance"], ["时间", "Time"], ["自由", "Freedom"],
  ["梦境", "Dreams"], ["重生", "Rebirth"], ["成长", "Becoming"], ["记忆", "Memory"],
] as const;

export const philosophies = [
  ["敢于开始", "Dare to begin"], ["扎根与积累", "Put down roots"], ["保持好奇", "Stay curious"],
  ["滋养内心", "Nurture within"], ["绽放自我", "Let yourself bloom"], ["持续完善", "Keep refining"],
  ["寻找平衡", "Find balance"], ["深度转化", "Embrace transformation"], ["探索未知", "Explore the unknown"],
  ["时间沉淀", "Let time deepen"], ["打破框架", "Think beyond the familiar"], ["接纳与包容", "Practise acceptance"],
] as const;

export type JournalEntry = { text: string; at: string };
export type Apple = {
  id: string; roll_id: string | null; question: string; planet: number; sign: number; house: number;
  language: "zh" | "en"; report: GardenReport; journal: JournalEntry[];
  created_at: string; published_at: string | null; saved_at: string | null;
};
export type Garden = { published_at: string | null; apples: Apple[] };
export type PublicApple = Pick<Apple, "id" | "planet" | "sign" | "house"> & { stage: number };
export type PublicGardenItem = { id: string; kind: "garden" | "apple"; publishedAt: string; apples: PublicApple[] };

export const appleColors = ["#e29475", "#d0aa69", "#f0ca8a", "#af91ce", "#ee9d94", "#d7b488", "#9bbfb0", "#b676a8", "#bc99df", "#a3a89a", "#85bfc2", "#9a9dd8"];
