"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emailPackageLabel, emailPackageSizes, type EmailPackagePrices } from "@/features/services/lib/email-reading-order";
import { saveEmailTarotPrices } from "./actions";

export function PriceForm({ prices }: { prices: EmailPackagePrices }) {
  const [state, action, pending] = useActionState(saveEmailTarotPrices, { message: "", saved: false });
  return (
    <form action={action} className="max-w-lg space-y-4">
      {emailPackageSizes.map((size) => (
        <label key={size} className="block space-y-2">
          <span>{emailPackageLabel(size).zh}（AUD）</span>
          <Input name={`price-${size}`} type="number" min={0.01} max={1000000} step={0.01}
            defaultValue={(prices[size] / 100).toFixed(2)} required />
        </label>
      ))}
      <Button type="submit" disabled={pending}>{pending ? "正在保存…" : "保存套餐价格"}</Button>
      {state.message && <p role={state.saved ? "status" : "alert"}>{state.message}</p>}
    </form>
  );
}
