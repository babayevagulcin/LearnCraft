import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

type SectionHeadingProps = {
  id: string;
  title: string;
  description?: string;
} & ({ href: string; linkLabel: string } | { href?: never; linkLabel?: never });

export function SectionHeading({ id, title, description, href, linkLabel }: SectionHeadingProps) {
  return (
    <ScrollReveal className="section-heading">
      <div>
        <h2 id={id}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link className="section-link button-text" href={href}>
          {linkLabel} <ArrowRight className="button-arrow" aria-hidden="true" size={17} />
        </Link>
      )}
    </ScrollReveal>
  );
}
