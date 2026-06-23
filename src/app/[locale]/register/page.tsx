import { setRequestLocale } from "next-intl/server";
import { RegisterForm } from "@/components/auth/register-form";
import type { Locale } from "@/lib/locale";

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <RegisterForm />;
}
