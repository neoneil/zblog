import type { OpenAIChartJson } from "./natal-chart";
import { natalChartGraphics, natalReportLabels, natalReportSections, type NatalReport } from "./natal-report";

export async function downloadNatalReport(report: NatalReport, chart: OpenAIChartJson, language: "zh" | "en", question: string, sample?: { birthplace: string }) {
  const { jsPDF } = await import("jspdf");
  await document.fonts.ready;
  const zh = language === "zh";
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  pdf.setProperties({
    title: natalReportLabels.title[language],
    author: "STELLARNESTS 星辰之巢",
    subject: zh ? "个人本命星盘报告" : "Personal natal chart report",
  });
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Unable to render report");
  const width = 1064;
  const left = 88;
  const limit = 1590;
  let page = 1;
  let y = 0;

  function font(size: number, bold = false) {
    ctx!.font = `${bold ? "600 " : ""}${size}px "Noto Sans CJK SC", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif`;
  }
  function rule(top: number) {
    ctx!.fillStyle = "#d7bf95";
    ctx!.fillRect(left, top, width, 2);
  }
  function start() {
    ctx!.fillStyle = "#fcfaf6";
    ctx!.fillRect(0, 0, canvas.width, canvas.height);
    ctx!.fillStyle = "#47265d";
    ctx!.fillRect(0, 0, canvas.width, 16);
    font(25, true);
    ctx!.fillStyle = "#51346a";
    ctx!.fillText("STELLARNESTS  ·  星辰之巢", left, 80);
    rule(112);
    y = 172;
  }
  function finish() {
    rule(1647);
    font(23);
    ctx!.fillStyle = "#5d4a66";
    ctx!.fillText(zh ? "私人星盘报告" : "Private natal chart report", left, 1694);
    ctx!.textAlign = "right";
    ctx!.fillText(String(page), left + width, 1694);
    ctx!.textAlign = "left";
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.85), "JPEG", 0, 0, 210, 297);
  }
  function nextPage() {
    finish();
    pdf.addPage();
    page++;
    start();
  }
  function ensure(space: number) {
    if (y + space > limit) nextPage();
  }
  function wrap(value: string) {
    const segmenter = new Intl.Segmenter(language, { granularity: "word" });
    const lines: string[] = [];
    let line = "";
    for (const { segment } of segmenter.segment(value)) {
      if (line && ctx!.measureText(line + segment).width > width) {
        lines.push(line.trimEnd());
        line = "";
      }
      for (const character of segment) {
        if (line && ctx!.measureText(line + character).width > width) {
          lines.push(line.trimEnd());
          line = "";
        }
        if (line || character.trim()) line += character;
      }
    }
    return [...lines, line];
  }
  function write(value: string, size = 26, bold = false, colour = "#302639") {
    font(size, bold);
    const step = Math.ceil(size * 1.4);
    for (const paragraph of value.split("\n")) {
      if (!paragraph.trim()) {
        y += Math.round(size * 0.55);
        continue;
      }
      for (const line of wrap(paragraph)) {
        ensure(step);
        font(size, bold);
        ctx!.fillStyle = colour;
        ctx!.fillText(line, left, y);
        y += step;
      }
    }
  }
  function heading(value: string) {
    ensure(170);
    write(value, 42, true, "#55316b");
    y += 16;
  }

  function chartWheel() {
    const size = 560;
    ensure(size + 45);
    const centreX = canvas.width / 2;
    const centreY = y + size / 2;
    const asc = chart.angles.find(({ key }) => key === "ascendant")?.absoluteDegrees ?? 0;
    const angle = (degree: number) => Math.PI - (degree - asc) * Math.PI / 180;
    const xy = (degree: number, radius: number): [number, number] =>
      [centreX + Math.cos(angle(degree)) * radius, centreY + Math.sin(angle(degree)) * radius];
    const line = (from: [number, number], to: [number, number]) => {
      ctx!.beginPath();
      ctx!.moveTo(...from);
      ctx!.lineTo(...to);
      ctx!.stroke();
    };
    ctx!.strokeStyle = "#b99ec8";
    ctx!.lineWidth = 2;
    for (const radius of [118, 223, 274]) {
      ctx!.beginPath();
      ctx!.arc(centreX, centreY, radius, 0, Math.PI * 2);
      ctx!.stroke();
    }
    const signs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
    ctx!.textAlign = "center";
    ctx!.textBaseline = "middle";
    font(29, true);
    ctx!.fillStyle = "#593272";
    signs.forEach((sign, index) => {
      line(xy(index * 30, 223), xy(index * 30, 274));
      ctx!.fillText(sign, ...xy(index * 30 + 15, 247));
    });
    font(23, true);
    for (const [index, house] of chart.houses.entries()) {
      const next = chart.houses[(index + 1) % chart.houses.length];
      const arc = (next.cuspDegrees - house.cuspDegrees + 360) % 360;
      line(xy(house.cuspDegrees, 118), xy(house.cuspDegrees, 223));
      ctx!.fillText(String(house.house), ...xy(house.cuspDegrees + arc / 2, 190));
    }
    const symbols: Record<string, string> = {
      sun: "☉", moon: "☽", mercury: "☿", venus: "♀", mars: "♂",
      jupiter: "♃", saturn: "♄", uranus: "♅", neptune: "♆", pluto: "♇",
    };
    const radii: Array<{ degree: number; radius: number }> = [];
    font(27, true);
    ctx!.fillStyle = "#73441e";
    for (const point of chart.planets) {
      const close = radii.filter(({ degree }) => Math.abs((point.absoluteDegrees - degree + 540) % 360 - 180) < 12);
      const radius = [146, 116, 86, 56].find((option) => close.every((prior) => prior.radius !== option)) ?? 146;
      radii.push({ degree: point.absoluteDegrees, radius });
      ctx!.fillText(symbols[point.key] ?? point.label.slice(0, 2), ...xy(point.absoluteDegrees, radius));
    }
    ctx!.textAlign = "left";
    ctx!.textBaseline = "alphabetic";
    y += size + 30;
  }

  start();
  heading(zh ? "完整本命星盘报告" : "Complete Natal Chart Report");
  if (sample) write(zh ? "公开样本 · 虚构出生资料" : "Public sample · Fictional birth details", 26, true, "#55316b");
  const { meta } = chart;
  const { year, month, day, hour, minute } = meta.birth;
  const pad = (number: number) => String(number).padStart(2, "0");
  write([meta.name, `${year}-${pad(month)}-${pad(day)}  ${pad(hour)}:${pad(minute)}`].filter(Boolean).join("  ·  "));
  if (sample) write(`${zh ? "出生地" : "Birthplace"} · ${sample.birthplace}`);
  write(zh ? `${meta.zodiacZh} · ${meta.houseSystemZh}` : `${meta.zodiac} · ${meta.houseSystem}`);
  if (meta.birth.latitude === 0 && meta.birth.longitude === 0) {
    write(zh ? "出生坐标为 0, 0，角点、宫位和依赖上升的福点仅供参考。" : "Birth coordinates are 0, 0. Angles, houses and the ascendant-based Fortune point are approximate.", 26);
  }
  y += 20;
  chartWheel();
  if (question) {
    heading(zh ? "本次提问" : "Your question");
    write(question);
    y += 16;
  }
  y += 25;
  heading(zh ? "星盘数据图表" : "Your chart at a glance");
  const colours = ["#aa6395", "#775c9d", "#367c91", "#a76a42"];
  for (const graph of natalChartGraphics(chart, language)) {
    const maximum = Math.max(1, ...graph.values.map(({ value }) => value));
    ensure(100 + graph.values.length * 35);
    write(`${graph.icon}  ${graph.title}`, 31, true, "#55316b");
    for (const [index, { label, value }] of graph.values.entries()) {
      font(24);
      ctx!.fillStyle = "#302639";
      ctx!.fillText(label, left, y);
      ctx!.fillStyle = "#e9dfeb";
      ctx!.fillRect(left + 185, y - 17, 785, 17);
      ctx!.fillStyle = colours[index % colours.length];
      ctx!.fillRect(left + 185, y - 17, 785 * value / maximum, 17);
      ctx!.fillStyle = "#302639";
      ctx!.fillText(String(value), left + 995, y);
      y += 35;
    }
    y += 30;
  }
  write(zh ? "图表显示星体落座、落宫与主要相位的数量。" : "Charts show counts by planet element, house and major aspect type.", 24);
  y += 25;
  heading(`✦  ${natalReportLabels.summary[language]}`);
  write(report.summary);

  for (const { icon, title, entries } of natalReportSections(report, chart, language)) {
    if (!entries.length) continue;
    y += 28;
    heading(`${icon}  ${title}`);
    for (const entry of entries) {
      ensure(entry.title ? 120 : 38);
      if (entry.title) {
        write(entry.title, 34, true, "#55316b");
        rule(y - 12);
        y += 15;
      }
      write(entry.text);
      y += 20;
    }
  }
  y += 28;
  heading(zh ? "✧  星盘位置速查" : "✧  Chart position reference");
  write(zh ? "星体与点位 · 星座度数 · 宫位" : "Body or point · zodiac position · house", 25, true);
  y += 18;
  for (const point of [...chart.planets, ...chart.angles, ...(chart.supplementalPoints ?? [])]) {
    const label = zh ? point.labelZh : point.label;
    const sign = zh ? point.signZh : point.sign;
    const house = point.house == null ? "" : zh ? ` · 第 ${point.house} 宫` : ` · House ${point.house}`;
    const retrograde = point.retrograde ? (zh ? " · 逆行" : " · Retrograde") : "";
    write(`${label}  ·  ${sign} ${point.signDegrees.toFixed(2)}°${house}${retrograde}`, 27);
  }

  y += 28;
  heading(zh ? "◇  主要相位速查" : "◇  Major aspect reference");
  write(zh ? "容许度是实际夹角与标准相位角度的差值。" : "The orb is the difference between the actual angle and the exact aspect angle.", 25);
  y += 18;
  for (const aspect of chart.aspects) {
    const points = zh
      ? `${aspect.point1LabelZh} · ${aspect.labelZh} · ${aspect.point2LabelZh}`
      : `${aspect.point1Label} · ${aspect.label} · ${aspect.point2Label}`;
    write(`${points}  ·  ${aspect.orb.toFixed(2)}°`, 26);
  }
  ensure(96);
  write(zh ? "本报告用于象征性自我探索。" : "This report is for symbolic self-reflection.", 24, false, "#5d4a66");
  finish();
  pdf.save(sample ? "STELLARNESTS-Daxiong-Sample-Report.pdf" : "STELLARNESTS-Natal-Chart-Report.pdf");
}
