"use client";

import { PRODUCT_DESCRIPTION_LIMIT } from "./limits";
import { EditorialTextEditor } from "@/components/editorial/text-editor";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { digitalProductCategories, digitalProductCategory } from "@/features/services/lib/digital-product-category";
import { formatPrice } from "@/features/services/lib/catalog";
import type { PhysicalProduct } from "@/features/services/lib/physical-products";
import { archiveShopProduct, saveShopProduct, type ProductActionResult, type ShopProductKind } from "./actions";

type BrowserTranslator = {
  create(options: {
    sourceLanguage: string;
    targetLanguage: string;
    signal: AbortSignal;
    monitor: (target: Pick<EventTarget, "addEventListener">) => void;
  }): Promise<{
    translate(text: string, options: { signal: AbortSignal }): Promise<string>;
    destroy(): void;
  }>;
};

const initial: ProductActionResult = { ok: false, message: "" };
const fields = [
  { name: "title_zh", label: "中文标题", limit: 120 },
  { name: "title_en", label: "英文标题", limit: 120 },
  { name: "subtitle_zh", label: "中文副标题", limit: 500 },
  { name: "subtitle_en", label: "英文副标题", limit: 500 },
] as const;
const inputClass = "w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--text)]";

function Editor({ product, kind }: { product?: PhysicalProduct; kind: ShopProductKind }) {
  const [result, setResult] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [translating, setTranslating] = useState(false);
  const [translationMessage, setTranslationMessage] = useState("");
  const [translated, setTranslated] = useState<{ text: string; revision: number }>();

  async function translate(form: HTMLFormElement | null) {
    if (!form || translating || pending) return;
    const snapshot = new FormData(form);
    const chinese = String(snapshot.get("description_zh") ?? "");
    const english = String(snapshot.get("description_en") ?? "");
    if (!chinese.trim() || chinese.length > PRODUCT_DESCRIPTION_LIMIT) {
      setTranslationMessage(`请先填写中文产品介绍，最多 ${PRODUCT_DESCRIPTION_LIMIT} 个字符。`);
      return;
    }

    const api = (window as Window & { Translator?: BrowserTranslator }).Translator;
    if (!api) {
      setTranslationMessage("当前浏览器不支持设备端翻译，请使用支持此功能的桌面版 Chrome。");
      return;
    }
    if (english.trim() && !window.confirm("用新译文替换当前的英文产品介绍？")) return;

    setTranslating(true);
    setTranslationMessage("正在准备语言包…");
    const signal = AbortSignal.timeout(45000);
    try {
      const translator = await api.create({
        sourceLanguage: "zh",
        targetLanguage: "en",
        signal,
        monitor(target) {
          target.addEventListener("downloadprogress", (event) => {
            const { loaded, total } = event as ProgressEvent;
            if (total > 0) setTranslationMessage(`正在下载语言包 ${Math.round(100 * loaded / total)}%`);
          });
        },
      });
      setTranslationMessage("正在翻译中文产品介绍…");
      let text: string;
      try {
        // Preserve the author's paragraph and line breaks.
        const parts = chinese.trim().split(/(\r?\n+)/);
        for (let index = 0; index < parts.length; index += 2) {
          if (parts[index].trim()) parts[index] = await translator.translate(parts[index], { signal });
        }
        text = parts.join("").trim();
      } finally {
        translator.destroy();
      }
      if (!text || text.length > PRODUCT_DESCRIPTION_LIMIT) {
        setTranslationMessage(text ? `译文超过 ${PRODUCT_DESCRIPTION_LIMIT} 字符，请缩短中文介绍后重试。` : "没有收到译文，请重试。");
        return;
      }
      const current = new FormData(form);
      if (current.get("description_zh") !== chinese || current.get("description_en") !== english) {
        setTranslationMessage("产品介绍已修改，请重新点击自动翻译。");
        return;
      }
      setTranslated((previous) => ({ text, revision: (previous?.revision ?? 0) + 1 }));
      setTranslationMessage("译文已填入英文产品介绍。");
    } catch (error) {
      if (signal.aborted) {
        setTranslationMessage("翻译等待超时，请检查网络，再点一次自动翻译。");
      } else if (error instanceof DOMException && error.name === "NotSupportedError") {
        setTranslationMessage("此浏览器无法加载中英语言包，请检查浏览器设置或换用支持设备端翻译的 Chrome。");
      } else {
        setTranslationMessage("无法准备语言包或完成翻译，请重试。");
      }
    } finally {
      setTranslating(false);
    }
  }


  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (translating) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    startTransition(async () => {
      try {
        const response = await saveShopProduct(form, kind);
        setResult(response);
        if (response.ok && !product) {
          element.reset();
          setTranslated(undefined);
          setTranslationMessage("");
        }
      } catch {
        setResult({ ok: false, message: "保存失败，请稍后重试。" });
      }
    });
  }

  function remove() {
    if (!product || !window.confirm(`从商店移除「${product.title_zh}」？`)) return;
    const form = new FormData();
    form.set("slug", product.slug);
    form.set("version", product.updated_at);
    startTransition(async () => {
      try {
        setResult(await archiveShopProduct(form, kind));
      } catch {
        setResult({ ok: false, message: "删除失败，请稍后重试。" });
      }
    });
  }

  return (
    <form onSubmit={save} className="space-y-4 py-4">
      {product && <>
        <input type="hidden" name="slug" value={product.slug} />
        <input type="hidden" name="version" value={product.updated_at} />
        <Image src={product.image} alt={product.title_zh} width={100} height={100} className="size-24 rounded-md object-cover" />
      </>}
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(({ name, label, limit }) => (
          <EditorialTextEditor key={name} name={name} label={label} required maxLength={limit}
            defaultValue={product?.[name]} ranges={product?.text_formats?.[name]} className={inputClass} />
        ))}
        <div className="grid items-start gap-3 sm:col-span-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <EditorialTextEditor name="description_zh" label="中文产品介绍（可选）" rows={5} maxLength={PRODUCT_DESCRIPTION_LIMIT}
            defaultValue={product?.description_zh} ranges={product?.text_formats?.description_zh} className={inputClass} />
          <div className="grid justify-items-center gap-2 self-center">
            <Button type="button" variant="secondary" disabled={pending || translating}
              onClick={(event) => void translate(event.currentTarget.form)}>
              {translating ? "翻译中…" : "自动翻译 →"}
            </Button>
            <p role="status" className="max-w-40 text-center text-xs text-[var(--text-soft)]">{translationMessage}</p>
          </div>
          <EditorialTextEditor key={translated?.revision ?? 0} name="description_en" label="英文产品介绍（可选）" rows={5} maxLength={PRODUCT_DESCRIPTION_LIMIT}
            defaultValue={translated?.text ?? product?.description_en}
            ranges={translated ? undefined : product?.text_formats?.description_en} className={inputClass} />
        </div>
        {kind === "digital" && product?.slug === "personal-tarot-reading-by-email" ? (
          <Link href="/admin/email-tarot" className="self-center text-sm underline">管理邮件塔罗的 1、3、6 题套餐价格</Link>
        ) : kind === "digital" && product?.slug === "tarot-reading" ? (
          <Link href="/admin/tarot-reading" className="self-center text-sm underline">管理塔罗在线咨询的四档时长价格</Link>
        ) : (
          <label className="space-y-1 text-sm">
            <span>价格（AUD）</span>
            <input name="price_aud" type="number" required min={0.01} max={1000000} step={0.01} defaultValue={product && (product.price_stars / 100).toFixed(2)} className={inputClass} />
          </label>
        )}
        <label className="space-y-1 text-sm">
          <span>{product ? "替换图片（可选）" : "商品图片"} · PNG、JPEG 或 WebP，最多 5 MB</span>
          <input name="image" type="file" accept="image/png,image/jpeg,image/webp" required={!product} className={inputClass} />
        </label>
      </div>
      {kind === "digital" && (
        <label className="block max-w-sm space-y-1 text-sm">
          <span>商品分类</span>
          <select name="category" required className={inputClass}
            defaultValue={product ? digitalProductCategory(product.slug, product.category) : ""}>
            <option value="" disabled>请选择商品分类</option>
            {digitalProductCategories.map(({ value, zh }) => <option key={value} value={value}>{zh}</option>)}
          </select>
        </label>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending || translating}>{pending ? "处理中…" : "保存商品"}</Button>
        {product && <Button type="button" variant="danger" disabled={pending || translating} onClick={remove}>删除商品</Button>}
      </div>
      {result.message && <p role="status">{result.message}</p>}
    </form>
  );
}

export default function ProductManager({ products, kind = "physical" }: { products: PhysicalProduct[]; kind?: ShopProductKind }) {
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const matches = products.filter((item) => [item.title_zh, item.title_en, item.slug].some((value) => value.toLowerCase().includes(term)));
  return (
    <div className="space-y-5">
      <details open className="rounded-lg border border-[var(--border)] px-4 py-3">
        <summary className="cursor-pointer font-semibold">新增{kind === "digital" ? "数字" : "实物"}商品</summary>
        <Editor kind={kind} />
      </details>
      <label className="block max-w-sm space-y-1 text-sm">
        <span>搜索商品</span>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} className={inputClass} />
      </label>
      {!matches.length && <p>暂无匹配商品。</p>}
      {matches.map((product) => (
        <details key={product.slug} className="rounded-lg border border-[var(--border)] px-4 py-3">
          <summary className="cursor-pointer font-semibold">{product.title_zh} · {kind === "digital" && ["personal-tarot-reading-by-email", "tarot-reading"].includes(product.slug) ? "套餐定价" : formatPrice(product.price_stars, "zh")}</summary>
          <Editor key={product.updated_at} product={product} kind={kind} />
        </details>
      ))}
    </div>
  );
}
