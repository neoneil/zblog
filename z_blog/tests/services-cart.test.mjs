import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
function load(path, imports = {}) {
  const { outputText } = ts.transpileModule(
    readFileSync(new URL(path, import.meta.url), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  );
  const exports = {};
  new Function("require", "exports", outputText)(
    (name) => imports[name] ?? require(name),
    exports,
  );
  return exports;
}
const images = load("../lib/site-images.ts");
const emailOrder = load("../features/services/lib/email-reading-order.ts");
const tarotOptions = load("../features/services/lib/tarot-reading-options.ts");
const imageImports = { "@/lib/site-images": images };
const catalog = load("../features/services/lib/catalog.ts", {
  ...imageImports,
  "./email-reading-order": emailOrder,
  "./tarot-reading-options": tarotOptions,
  "./service-guide-assets": load("../features/services/lib/service-guide-assets.ts", imageImports),
});
const cart = load("../features/services/lib/cart.ts", { "./catalog": catalog, "./email-reading-order": emailOrder, "./tarot-reading-options": tarotOptions });

test("ten bilingual products have distinct catalog images, minor-unit AUD prices and valid routes", () => {
  assert.equal(catalog.products.length, 10);
  assert.equal(new Set(catalog.products.map((p) => p.id)).size, 10);
  assert.equal(new Set(catalog.products.map((p) => p.slug)).size, 10);
  assert.equal(new Set(catalog.products.map((p) => p.image)).size, 10);
  for (const p of catalog.products) {
    assert.ok(Object.values(images.siteImages).some(({ id }) => p.image === `/api/site-images/${id}`) ||
      existsSync(new URL(`../public${p.image}`, import.meta.url)));
    assert.ok(Number.isSafeInteger(p.priceCents) && p.priceCents > 0);
    assert.ok(p.title.en.length && p.title.zh.length && p.intro.zh.length);
    assert.equal(catalog.productHref(p), `/services/${p.slug}`);
  }
  assert.equal(catalog.getProduct("tarot-reading").priceCents, 9000);
  assert.match(catalog.formatPrice(14378), /143\.78/);
});

test("filters and all sort options work without mutating the catalog", () => {
  const before = JSON.stringify(catalog.products);
  assert.equal(catalog.selectProducts("courses", "title-asc").length, 2);
  assert.equal(catalog.selectProducts("readings", "title-asc").length, 3);
  assert.equal(catalog.selectProducts("physical", "title-asc").length, 3);
  assert.equal(catalog.selectProducts("special", "title-asc").length, 2);
  for (const field of ["title", "price", "date"]) {
    const asc = catalog.selectProducts("all", `${field}-asc`).map((p) => p.id);
    const desc = catalog
      .selectProducts("all", `${field}-desc`)
      .map((p) => p.id);
    assert.deepEqual(asc, desc.reverse());
  }
  assert.equal(
    catalog.selectProducts("all", "title-asc")[0].id,
    "arcane-creations",
  );
  assert.equal(
    catalog.selectProducts("all", "price-asc")[0].id,
    "arcane-creations",
  );
  assert.equal(JSON.stringify(catalog.products), before);
});

test("cart rejects corrupt, forged and out-of-bounds records and merges duplicate products", () => {
  for (const value of [null, {}, "not-json", 1])
    assert.deepEqual(cart.normaliseCart(value), []);
  assert.deepEqual(
    cart.normaliseCart([
      { productId: "fake", quantity: 1 },
      { productId: "tarot-reading", quantity: 0 },
      { productId: "tarot-reading", quantity: 100 },
      { productId: "tarot-reading", quantity: 1.2 },
    ]),
    [],
  );
  assert.deepEqual(
    cart.normaliseCart([
      { productId: "tarot-reading", quantity: 90 },
      { productId: "tarot-reading", quantity: 20 },
    ]),
    [{ productId: "tarot-reading", quantity: 90 }],
  );
  const forged = [{ productId: "tarot-reading", quantity: 2, priceCents: 1 }];
  assert.equal(cart.cartTotals(forged).subtotalCents, 9000);
});

test("quantities, removals and exact integer subtotals remain consistent", () => {
  let value = cart.changeQuantity([], "tarot-reading", 1);
  value = cart.changeQuantity(value, "tarot-reading", 45);
  value = cart.changeQuantity(value, "natal-masterclass", 2);
  assert.deepEqual(cart.cartTotals(value), { count: 3, subtotalCents: 51300 });
  assert.deepEqual(cart.changeQuantity(value, "fake", 1), value);
  assert.deepEqual(cart.changeQuantity(value, "tarot-reading", -1), value);
  assert.deepEqual(cart.changeQuantity(value, "tarot-reading", 100), value);
  value = cart.changeQuantity(value, "tarot-reading", 0);
  assert.deepEqual(cart.cartTotals(value), { count: 2, subtotalCents: 37800 });
  assert.deepEqual(cart.changeQuantity(value, "natal-masterclass", 0), []);
});
