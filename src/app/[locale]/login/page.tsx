import { setRequestLocale } from "next-intl/server";
import { LoginForm } from "@/components/auth/login-form";
import type { Locale } from "@/lib/locale";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LoginForm />;
}
