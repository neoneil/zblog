import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("novel places the unchanged character profiles between the synopsis and celestial order", () => {
  const source = read("../features/tarot-novel/components/novel-experience.tsx");
  const start = source.indexOf("{introduction}");
  const landing = source.slice(start, source.indexOf("export function NovelAct"));
  const chapters = landing.indexOf("<ChapterDirectory chapters={chapters}");
  const synopsis = landing.indexOf('id="synopsis"');
  const characters = landing.indexOf('id="characters"');
  const astrology = landing.indexOf('id="astrology"');
  assert.ok(chapters > 0 && synopsis > chapters && characters > synopsis && astrology > characters);
  const profiles = landing.slice(characters, astrology);
  assert.match(profiles, /protagonists\.map/);
  assert.match(profiles, /styles\.profileCopy/);
  assert.match(profiles, /person\.arc\.map/);
  assert.doesNotMatch(landing, /人物关系网|\/novel\/image[12]\.png/);
  const css = read("../features/tarot-novel/components/novel-world.module.css");
  assert.match(css, /height: 25%/);
  assert.match(css, /novelOverlayRise/);
});

test("directory return control is bilingual, keyboard accessible and fixed to viewport", () => {
  const component = read("../features/tarot-novel/components/novel-experience.tsx");
  assert.match(component, /返回目录", "Back to directory/);
  assert.match(component, /role="tooltip"/);
  assert.match(component, /aria-describedby=\{tooltipId\}/);
  const css = read("../features/tarot-novel/components/novel-world.module.css");
  assert.match(css, /\.world \.backToDirectory\s*\{\s*position: fixed/);
  assert.match(css, /:is\(:hover, :focus-visible\) \.directoryTooltip/);
  assert.match(css, /\.jumpNav \.jumpLink\s*\{[^}]*min-height: 52px/);
});

test("archives validate their routes and trial narratives are always visible", () => {
  const route = read("../app/tarot-novel/world/[section]/page.tsx");
  assert.match(route, /section !== "characters"/);
  assert.match(route, /permanentRedirect\("\/tarot-novel#characters"\)/);
  assert.match(route, /notFound\(\)/);
  const component = read("../features/tarot-novel/components/novel-experience.tsx");
  assert.match(component, /styles\.trialStory/);
  assert.match(component, /<h4>\{text\("试炼故事", "Trial story"\)\}<\/h4>/);
  assert.doesNotMatch(component, /展开试炼故事/);
  assert.match(component, /<p>\{t\(trial.content\)\}<\/p>/);
});

test("footer and main navigation share the same blue shine treatment and updated slogan", () => {
  for (const file of ["site-navigation.tsx", "footer-navigation.tsx"])
    assert.match(read(`../components/site/${file}`), /navigation-link.module.css/);
  const css = read("../components/site/navigation-link.module.css");
  assert.match(css, /navigationShine/);
  assert.match(css, /var\(--title-ink\)/);
  assert.doesNotMatch(read("../components/site/footer-navigation.module.css"), /var\(--primary\)/);
  const copy = read("../lib/i18n/copy.ts");
  const footer = copy.slice(copy.indexOf("footerDescription:"), copy.indexOf("footerRights:"));
  assert.match(footer, /Amidst Chaos, Always Centered/);
  assert.match(footer, /身处混沌，始终自有中心/);
  assert.doesNotMatch(footer, /童年|childhood/);
});
