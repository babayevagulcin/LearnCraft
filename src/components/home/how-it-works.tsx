import { ClipboardPenLine, Compass, Paintbrush } from "lucide-react";
import { useTranslations } from "next-intl";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { SectionHeading } from "./section-heading";

const steps = [
  { id: "discover", icon: Compass },
  { id: "apply", icon: ClipboardPenLine },
  { id: "learn", icon: Paintbrush },
] as const;

export function HowItWorks() {
  const t = useTranslations("Process");

  return (
    <section className="process-section" aria-labelledby="process-title">
      <div className="site-container">
        <SectionHeading id="process-title" title={t("title")} />
        <StaggerContainer as="ol" className="process-grid">
          {steps.map(({ id, icon: Icon }, index) => (
            <StaggerItem className="process-step" key={id}>
              <span className="process-icon" aria-hidden="true"><Icon size={22} /></span>
              <span className="process-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{t(id)}</h3>
              <p>{t(`${id}Description`)}</p>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
