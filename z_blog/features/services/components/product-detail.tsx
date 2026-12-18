"use client";

import { FormattedText } from "@/components/editorial/formatted-text";

import { defaultEmailPackagePrices, emailPackageLabel, emailPackageSize, EMAIL_READING_PRODUCT_ID } from "../lib/email-reading-order";
import { TAROT_READING_ID, tarotDuration, tarotDurationLabel, tarotDurations } from "../lib/tarot-reading-options";
import { tarotConsultationDraft } from "../lib/tarot-consultation-draft";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Share2,
  Pin,
  ShoppingBag,
  MessageCircle,
  X,
} from "lucide-react";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  products,
  formatProductPrice,
  isProductPurchasable,
  type Product,
} from "../lib/catalog";
import { useCart } from "./use-cart";
import { MAX_QUANTITY } from "../lib/cart";
import { ProductCard, QuantityControl, ShopShell, styles } from "./shop-shared";
import { serviceGuides } from "../lib/service-guides";
import ServiceGuideContent from "./service-guide-content";
import { NatalConsultationForm, NatalConsultationHeading } from "./natal-consultation-form";
import EmailReadingForm from "./email-reading-form";

export default function ProductDetail({ product, catalog = products }: { product: Product; catalog?: Product[] }) {
  const guide = serviceGuides[product.id] ?? (product.birthForm ? serviceGuides["natal-masterclass"] : undefined);
  const emailReading = product.id === EMAIL_READING_PRODUCT_ID;
  const { t, language } = usePreferences(),
    cart = useCart();
  const [quantity, setQuantity] = useState(1),
    [open, setOpen] = useState(false);
  const liveTarot = product.id === TAROT_READING_ID;
  const [selectedDuration, setSelectedDuration] = useState<number>();
  const duration = tarotDuration(selectedDuration ?? cart.cart.find((line) => line.productId === product.id)?.quantity ?? 30);
  const canAdd =
    isProductPurchasable(product) &&
    (cart.cart.find((line) => line.productId === product.id)?.quantity ?? 0) +
      quantity <=
      MAX_QUANTITY;
  const subtitle = t(product.subtitle ?? product.intro);
  const wideDescription = product.id !== "stellar-soul-sigil";
  const descriptionAndContact = (
    <div className={`${styles.copy} border-t border-[var(--border)] py-5`}>
      <section>
        <h2>{t({ zh: "产品介绍", en: "Product description" })}</h2>
        {product.description && <p className="whitespace-pre-wrap break-words"><FormattedText text={t(product.description)} ranges={product.textFormats?.[`description_${language}`]} /></p>}
      </section>
      <Link href="/contact" className="text-[var(--primary)]">
        {t({ en: "Contact us", zh: "联系我们" })}
      </Link>
    </div>
  );
  const additionalCopy = (
    <div className={styles.copy}>
      {guide && product.category !== "physical" && !product.description ? (
        <p className={styles.serviceTagline}>{t(guide.tagline)}</p>
      ) : (
        <>
          {product.sections.map((section) => (
            <section key={section.title.en}>
              <h2>{t(section.title)}</h2>
              {section.paragraphs?.filter((paragraph) => t(paragraph) !== subtitle).map((paragraph) => (
                <p key={paragraph.en}>{t(paragraph)}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((item) => (
                    <li key={item.en}>{t(item)}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </>
      )}
    </div>
  );
  return (
    <ShopShell>
      <Link className={styles.back} href="/services">
        <ArrowLeft size={16} aria-hidden />
        {t({ en: "All products", zh: "全部产品" })}
      </Link>
      <div className={styles.detail}>
        <Image
          className={styles.mainImage}
          src={product.image}
          alt={t(product.title)}
          width={1200}
          height={800}
          priority
          sizes="(min-width: 1168px) 532px, (min-width: 900px) calc((100vw - 104px) / 2), calc(100vw - 48px)"
        />
        <div className={styles.productInfo}>
          <h1><FormattedText text={t(product.title)} ranges={product.textFormats?.[`title_${language}`]} /></h1>
          {subtitle && <p className={styles.productSubtitle}><FormattedText text={subtitle} ranges={product.textFormats?.[`subtitle_${language}`]} /></p>}
          {!liveTarot && <p className={styles.price}>
            {formatProductPrice(product, language)}
            {emailReading && <span className={styles.minor}> · {t(emailPackageLabel(1))}</span>}
          </p>}
          {!wideDescription && product.availabilityNote && (
            <p className={styles.availabilityNote} role="status">
              {t(product.availabilityNote)}
            </p>
          )}
          {product.birthForm ? (
            <NatalConsultationHeading />
          ) : !emailReading && !liveTarot ? (
            <div className={styles.buy}>
              <div>
                <p>{t({ en: "Quantity", zh: "数量" })}</p>
                <QuantityControl
                  value={quantity}
                  onChange={setQuantity}
                  label={t({ en: "Product quantity", zh: "商品数量" })}
                />
              </div>
              {!canAdd && (
                <p role="status" className="text-[var(--danger)]">
                  {t({
                    en: "A maximum of 99 of this item can be added to your cart.",
                    zh: "购物车中此商品的数量上限为99。",
                  })}
                </p>
              )}
              <Button
                disabled={!canAdd}
                onClick={() => {
                  cart.add(product.id, quantity);
                  setOpen(true);
                }}
              >
                <ShoppingBag size={18} aria-hidden />
                {t({ en: "Add to cart", zh: "加入购物车" })}
              </Button>
            </div>
          ) : null}
          {!product.birthForm && !emailReading && !liveTarot && !wideDescription && descriptionAndContact}
          {!product.birthForm && !wideDescription && additionalCopy}
          {!wideDescription && !product.birthForm && <nav
            className={styles.social}
            aria-label={t({ en: "Social links", zh: "社交链接" })}
          >
            <Link href="/">
              <Share2 size={16} aria-hidden />
              {t({ en: "Share", zh: "分享" })}
            </Link>
            <Link href="/">
              <MessageCircle size={16} aria-hidden />
              {t({ en: "Tweet", zh: "推文" })}
            </Link>
            <Link href="/">
              <Pin size={16} aria-hidden />
              {t({ en: "Pin it", zh: "收藏" })}
            </Link>
          </nav>}
        </div>
      </div>
      {liveTarot && (
        <section id="tarot-consultation-order" aria-labelledby="tarot-order-title" className="mt-6 scroll-mt-24 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 sm:px-6">
          <form className="grid gap-5 py-5" onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const name = String(form.get("name") ?? "").trim();
            const email = String(form.get("email") ?? "").trim();
            if (!name || !email || !isProductPurchasable(product)) return;
            tarotConsultationDraft.contact = { name, email };
            cart.setQuantity(product.id, duration);
            setQuantity(duration);
            setOpen(true);
          }}>
            <fieldset>
              <legend id="tarot-order-title" className="mb-3 text-lg font-semibold">{t({ en: "Duration and fee", zh: "时长与费用" })}</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                {tarotDurations.map((option) => (
                  <label key={option} className="flex cursor-pointer items-start gap-2 rounded-lg border border-[var(--border)] p-3 has-[:checked]:border-[var(--primary)]">
                    <input className="mt-1" type="radio" name="tarot-duration" checked={duration === option} onChange={() => setSelectedDuration(option)} />
                    <span className="min-w-0">
                      <span className="block">{t(tarotDurationLabel(option))}</span>
                      <span className="font-semibold">{formatProductPrice(product, language, option)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span>{t({ en: "Full name", zh: "姓名" })}</span>
                <Input name="name" autoComplete="name" defaultValue={tarotConsultationDraft.contact?.name} required pattern={String.raw`.*\S.*`} maxLength={120} />
              </label>
              <label className="space-y-1">
                <span>{t({ en: "Email", zh: "邮箱" })}</span>
                <Input name="email" type="email" autoComplete="email" defaultValue={tarotConsultationDraft.contact?.email} required maxLength={254} />
              </label>
            </div>
            <Button type="submit" className="justify-self-start" disabled={!isProductPurchasable(product)}>
              <ShoppingBag size={18} aria-hidden />
              {t({ en: "Add to cart", zh: "加入购物车" })}
            </Button>
          </form>
          {!wideDescription && descriptionAndContact}
        </section>
      )}
      {emailReading && (
        <section className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 sm:px-6">
            <EmailReadingForm
              prices={product.emailPackagePrices ?? defaultEmailPackagePrices}
              initialSize={emailPackageSize(cart.cart.find((line) => line.productId === product.id)?.quantity ?? 1)}
              onAdd={(size) => {
                cart.setQuantity(product.id, size);
                setQuantity(size);
                setOpen(true);
              }}
            />
          {!wideDescription && descriptionAndContact}
        </section>
      )}
      {product.birthForm && (
        <section aria-labelledby="natal-consultation-title" className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 sm:px-6">
          <NatalConsultationForm productId={product.id} onAdd={() => {
            cart.setQuantity(product.id, 1);
            setOpen(true);
          }} />
          {!wideDescription && descriptionAndContact}
        </section>
      )}
      {!wideDescription && guide && <ServiceGuideContent guide={guide} />}
      {!wideDescription && product.gallery?.map((image) => (
        <figure key={image.src} className={styles.productGallery}>
          <Image
            src={image.src}
            alt={t(image.alt)}
            width={image.width}
            height={image.height}
            sizes="(max-width: 1152px) 100vw, 1120px"
          />
          <figcaption>{t(image.alt)}</figcaption>
        </figure>
      ))}
      {!wideDescription && emailReading && (
        <ButtonLink href="#email-reading-order" variant="secondary">
          {t({
            zh: "立即购买私人塔罗占卜",
            en: "BOOK YOUR PERSONAL TAROT READING",
          })}
        </ButtonLink>
      )}
      {wideDescription && (
        <div id="product-description" className="mt-8 space-y-5">
          {descriptionAndContact}
        </div>
      )}
      {!wideDescription && (
        <section className={styles.recommend}>
          <h2>{t({ en: "You May Also Like", zh: "你可能也喜欢" })}</h2>
          <div className={styles.grid}>
            {catalog
              .filter((item) => item.id !== product.id)
              .map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
          </div>
        </section>
      )}
      <AddedToCart
        product={product}
        quantity={quantity}
        open={open}
        onClose={() => setOpen(false)}
        count={cart.count}
      />
    </ShopShell>
  );
}

function AddedToCart({
  product,
  quantity,
  open,
  onClose,
  count,
}: {
  product: Product;
  quantity: number;
  open: boolean;
  onClose: () => void;
  count: number;
}) {
  const { t } = usePreferences(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    else if (!open && ref.current?.open) ref.current.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={styles.popup}
      aria-labelledby="cart-added-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          onClose();
      }}
    >
      <header>
        <Check size={20} aria-hidden />
        <h2 id="cart-added-title">
          {t({ en: "Just added to your cart", zh: "已加入购物车" })}
        </h2>
        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          title={t({ en: "Close", zh: "关闭" })}
          aria-label={t({
            en: "Close cart notification",
            zh: "关闭购物车提示",
          })}
        >
          <X size={18} aria-hidden />
        </Button>
      </header>
      <div className={styles.popupProduct}>
        <Image src={product.image} alt="" width={80} height={80} />
        <div>
          <p>{t(product.title)}</p>
          <p>
            {product.id === TAROT_READING_ID ? t(tarotDurationLabel(tarotDuration(quantity))) : product.id === EMAIL_READING_PRODUCT_ID ? t(emailPackageLabel(emailPackageSize(quantity))) : `${t({ en: "Quantity", zh: "数量" })}: ${quantity}`}
          </p>
        </div>
      </div>
      <div className={styles.popupActions}>
        <ButtonLink href="/cart" onClick={onClose}>
          {t({ en: "View cart", zh: "查看购物车" })} ({count})
        </ButtonLink>
        <Button variant="ghost" onClick={onClose}>
          {t({ en: "Continue shopping", zh: "继续购物" })}
        </Button>
      </div>
    </dialog>
  );
}
