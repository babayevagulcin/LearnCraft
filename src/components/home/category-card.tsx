import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

const imageSizes = {
  lead: "(min-width: 1440px) 527px, (min-width: 901px) 40vw, 95vw",
  tile: "(min-width: 1440px) 421px, (min-width: 901px) 32vw, (min-width: 360px) 48vw, 95vw",
  compact: "88px",
};

type CategoryCardProps = {
  href: string;
  image: string;
  name: string;
  layout: keyof typeof imageSizes;
};

export function CategoryCard({ href, image, name, layout }: CategoryCardProps) {
  return (
    <Link className="category-card" href={href}>
      <div className="category-photo card-photo">
        <Image
          src={image}
          alt=""
          fill
          sizes={imageSizes[layout]}
        />
      </div>
      <div className="category-label">
        <h3>{name}</h3>
        <span className="category-arrow">
          <ArrowUpRight size={17} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
