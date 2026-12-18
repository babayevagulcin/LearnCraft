import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import type { routing } from "@/i18n/routing";
import { getWhatsAppHref } from "@/lib/whatsapp";
import "./contact.css";

type ContactProps = { params: Promise<{ locale: (typeof routing.locales)[number] }> };
const contactEmail = "gulchinnbabayeva@gmail.com";

export async function generateMetadata({ params }: ContactProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  return { title: t("metaTitle"), description: t("description") };
}

export default async function ContactPage({ params }: ContactProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");
  const whatsappHref = getWhatsAppHref(t("message"));

  return (
    <div className="site-container contact-page">
      <header className="contact-intro">
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>
      <ul className="contact-options" aria-label={t("channelTitle")}>
        <li className="contact-channel">
          <span className="contact-channel-icon"><MessageCircle size={21} aria-hidden="true" /></span>
          <h2>WhatsApp</h2>
          <p>{t("channelDescription")}</p>
          <a className="button button-cta" href={whatsappHref}>{t("whatsapp")}<ArrowRight size={17} className="button-arrow" aria-hidden="true" /></a>
        </li>
        <li className="contact-channel">
          <span className="contact-channel-icon"><Mail size={21} aria-hidden="true" /></span>
          <h2>{t("email")}</h2>
          <p>{contactEmail}</p>
          <a className="button button-cta" href={`mailto:${contactEmail}`}>{t("emailAction")}<ArrowRight size={17} className="button-arrow" aria-hidden="true" /></a>
        </li>
      </ul>
      <Link className="section-link" href={routes.about}>{t("about")}<ArrowRight size={16} className="button-arrow" aria-hidden="true" /></Link>
    </div>
  );
}
