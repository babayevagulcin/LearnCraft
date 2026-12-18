"use client";

import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { useFavorites } from "@/components/home/favorite-provider";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";

export function AccountLink(props: Omit<ComponentProps<typeof Link>, "href" | "children">) {
  const signedIn = useFavorites()?.status === "authenticated";
  const navigation = useTranslations("Navigation");
  const learner = useTranslations("Learner");
  return <Link {...props} href={signedIn ? routes.account : routes.signIn}>
    {signedIn ? learner("accountLink") : navigation("signIn")}
  </Link>;
}
