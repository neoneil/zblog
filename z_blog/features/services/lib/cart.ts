import { EMAIL_READING_PRODUCT_ID, emailPackageSize } from "./email-reading-order";
import { TAROT_READING_ID, tarotDuration } from "./tarot-reading-options";
import { getProduct, isProductPurchasable, productTotalCents } from "./catalog";

export type CartLine = { productId: string; quantity: number };
export const CART_KEY = "cosmic-childhood-cart-v1";
export const MAX_QUANTITY = 99;
function isCartProduct(id: unknown): id is string {
  return typeof id === "string" && (isProductPurchasable(getProduct(id)) ||
    /^(?:physical|digital)-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id));
}
export function normaliseCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const quantities = new Map<string, number>();
  for (const line of value.slice(0, 100)) {
    if (
      !line ||
      typeof line !== "object" ||
      !isCartProduct(line.productId) ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > MAX_QUANTITY
    )
      continue;
    if (line.productId === TAROT_READING_ID) {
      const duration = tarotDuration(line.quantity);
      if (duration === line.quantity || !quantities.has(line.productId)) {
        quantities.set(line.productId, duration);
      }
      continue;
    }
    if (line.productId === EMAIL_READING_PRODUCT_ID) {
      quantities.set(line.productId, emailPackageSize(Math.max(line.quantity, quantities.get(line.productId) ?? 0)));
      continue;
    }
    quantities.set(
      line.productId,
      Math.min(
        MAX_QUANTITY,
        (quantities.get(line.productId) ?? 0) + line.quantity,
      ),
    );
  }
  return [...quantities].map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}
export function changeQuantity(
  cart: CartLine[],
  productId: string,
  quantity: number,
) {
  if (
    !isCartProduct(productId) ||
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > MAX_QUANTITY
  )
    return cart;
  const others = cart.filter((line) => line.productId !== productId);
  if (quantity === 0) return others;
  return normaliseCart([
    ...cart.map((line) =>
      line.productId === productId ? { productId, quantity } : line,
    ),
    ...(!cart.some((line) => line.productId === productId)
      ? [{ productId, quantity }]
      : []),
  ]);
}
export function cartTotals(cart: CartLine[]) {
  return normaliseCart(cart).reduce(
    (total, line) => {
      const product = getProduct(line.productId);
      return {
        count: total.count + ([EMAIL_READING_PRODUCT_ID, TAROT_READING_ID].includes(line.productId) ? 1 : line.quantity),
        subtotalCents: total.subtotalCents + (product ? productTotalCents(product, line.quantity) : 0),
      };
    },
    { count: 0, subtotalCents: 0 },
  );
}
