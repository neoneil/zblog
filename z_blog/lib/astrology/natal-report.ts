import type { OpenAIChartJson } from "./natal-chart";

export const elements = [
  { zh: "火", en: "Fire" }, { zh: "土", en: "Earth" },
  { zh: "风", en: "Air" }, { zh: "水", en: "Water" },
] as const;

export function countNatalElements(chart: OpenAIChartJson) {
  const counts = [0, 0, 0, 0];
  for (const { absoluteDegrees } of chart.planets) {
    counts[Math.floor(absoluteDegrees / 30) % 4]++;
  }
  return counts;
}

export type NatalReport = {
  summary: string;
  planets: string[];
  houses: string[];
  points: string[];
  aspects: string;
};

export const natalReportLabels = {
  title: { zh: "星辰之巢｜完整本命星盘报告", en: "STELLARNESTS | Complete Natal Chart Report" },
  summary: { zh: "星盘摘要", en: "Chart overview" },
  elements: { zh: "四元素分布", en: "Element distribution" },
  planets: { zh: "十颗星体", en: "The ten planets" },
  houses: { zh: "十二宫", en: "The twelve houses" },
  points: { zh: "交点、黑月莉莉丝与福点", en: "Lunar nodes, Black Moon Lilith and Part of Fortune" },
  aspects: { zh: "重点相位", en: "Key aspects" },
};

export function natalReportSections(report: NatalReport, chart: OpenAIChartJson, language: "zh" | "en") {
  const zh = language === "zh";
  const labels = natalReportLabels;
  const pointTitle = (point: OpenAIChartJson["planets"][number]) =>
    `${zh ? point.labelZh : point.label} · ${zh ? point.signZh : point.sign} ${point.signDegrees.toFixed(2)}°${point.house == null ? "" : zh ? ` · 第 ${point.house} 宫` : ` · House ${point.house}`}${point.retrograde ? zh ? " · 逆行" : " · Retrograde" : ""}`;
  return [
    { icon: reportIcons.planets, title: labels.planets[language], entries: chart.planets.map((point, index) => ({ title: pointTitle(point), text: report.planets[index] })) },
    { icon: reportIcons.houses, title: labels.houses[language], entries: chart.houses.map((house, index) => ({
      title: zh ? `第 ${house.house} 宫 · ${house.signZh} ${house.signDegrees.toFixed(2)}°` : `House ${house.house} · ${house.sign} ${house.signDegrees.toFixed(2)}°`,
      text: report.houses[index],
    })) },
    { icon: reportIcons.points, title: labels.points[language], entries: (chart.supplementalPoints ?? []).map((point, index) => ({ title: pointTitle(point), text: report.points[index] })) },
    { icon: reportIcons.aspects, title: labels.aspects[language], entries: [{ title: "", text: report.aspects }] },
  ];
}

export const reportIcons = {
  planets: "✧", houses: "⌂", points: "☊", aspects: "◇",
} as const;

export function natalChartGraphics(chart: OpenAIChartJson, language: "zh" | "en") {
  const counts = countNatalElements(chart);
  const byHouse = Array.from({ length: 12 }, (_, i) => chart.planets.filter(({ house }) => house === i + 1).length);
  const aspectTypes = [
    ["conjunction", "合相", "Conjunction"],
    ["sextile", "六合", "Sextile"],
    ["square", "刑相", "Square"],
    ["trine", "拱相", "Trine"],
    ["opposition", "冲相", "Opposition"],
  ];
  const zh = language === "zh";
  return [
    { id: "elements", icon: "✦", title: natalReportLabels.elements[language], values: elements.map((element, index) => ({ label: element[language], value: counts[index] })) },
    { id: "houses", icon: "⌂", title: zh ? "十颗星体的宫位分布" : "Planets by house", values: byHouse.map((value, index) => ({ label: zh ? `第 ${index + 1} 宫` : `House ${index + 1}`, value })) },
    { id: "aspects", icon: "◇", title: zh ? "主要相位类型分布" : "Major aspects by type", values: aspectTypes.map(([type, cn, en]) => ({ label: zh ? cn : en, value: chart.aspects.filter(({ label }) => label === type).length })) },
  ];
}
