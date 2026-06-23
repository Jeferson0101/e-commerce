"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { OrderSummary } from "@/components/product/product-card";
import type { CartItemView } from "@/lib/cart";
import type { Locale } from "@/lib/locale";

type ShippingOption = {
  method: "PAC" | "SEDEX";
  price: number;
  days: number;
  label: string;
};

export function CheckoutForm({
  locale,
  items,
  subtotal,
  defaultEmail,
}: {
  locale: Locale;
  items: CartItemView[];
  subtotal: number;
  defaultEmail?: string | null;
}) {
  const t = useTranslations("checkout");
  const shippingT = useTranslations("shipping");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<ShippingOption[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<"PAC" | "SEDEX">("PAC");
  const [form, setForm] = useState({
    email: defaultEmail ?? "",
    shippingName: "",
    shippingPhone: "",
    street: "",
    number: "",
    complement: "",
    district: "",
    city: "",
    state: "",
    zipCode: "",
  });

  const selectedShipping = useMemo(
    () => options.find((option) => option.method === selectedMethod) ?? options[0],
    [options, selectedMethod],
  );

  async function fetchShipping() {
    setLoading(true);
    const response = await fetch("/api/shipping/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zipCode: form.zipCode }),
    });
    const data = await response.json();
    const nextOptions = data.options ?? [];
    setOptions(nextOptions);
    const cheapest = [...nextOptions].sort((a, b) => a.price - b.price)[0];
    if (cheapest) setSelectedMethod(cheapest.method);
    setLoading(false);
    setStep(2);
  }

  async function submitCheckout() {
    if (!selectedShipping) return;
    setLoading(true);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        locale,
        shippingMethod: selectedShipping.method,
        shippingCost: selectedShipping.price,
        shippingDays: selectedShipping.days,
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (data.initPoint) {
      window.location.href = data.initPoint;
      return;
    }
    if (data.orderId) {
      window.location.href = `/${locale}/order/${data.orderId}?email=${encodeURIComponent(form.email)}`;
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {step === 1 ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("stepContact")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {[
                ["email", t("email")],
                ["shippingName", t("name")],
                ["shippingPhone", t("phone")],
                ["zipCode", t("zipCode")],
                ["street", t("street")],
                ["number", t("number")],
                ["complement", t("complement")],
                ["district", t("district")],
                ["city", t("city")],
                ["state", t("state")],
              ].map(([key, label]) => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={key}>{label}</Label>
                  <Input
                    id={key}
                    value={form[key as keyof typeof form]}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                  />
                </div>
              ))}
              <div className="md:col-span-2">
                <Button onClick={fetchShipping} disabled={loading}>
                  {t("stepShipping")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {step >= 2 ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("stepShipping")}</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={selectedMethod}
                onValueChange={(value) => setSelectedMethod(value as "PAC" | "SEDEX")}
                className="space-y-3"
              >
                {options.map((option) => (
                  <label
                    key={option.method}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value={option.method} />
                      <div>
                        <p className="font-medium">
                          {option.method === "PAC" ? shippingT("pac") : shippingT("sedex")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {shippingT("days", { count: option.days })}
                        </p>
                      </div>
                    </div>
                    <span>R$ {option.price.toFixed(2)}</span>
                  </label>
                ))}
              </RadioGroup>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Voltar
                </Button>
                <Button onClick={() => setStep(3)} disabled={!selectedShipping}>
                  {t("stepReview")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {step === 3 ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("stepReview")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button onClick={submitCheckout} disabled={loading || !selectedShipping}>
                {t("payWithMercadoPago")}
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <OrderSummary
        locale={locale}
        subtotal={subtotal}
        shipping={selectedShipping?.price ?? 0}
        total={subtotal + (selectedShipping?.price ?? 0)}
      />
    </div>
  );
}
