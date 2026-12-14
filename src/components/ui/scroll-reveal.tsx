import type { CSSProperties, ReactNode } from "react";

type MotionStyle = CSSProperties & Record<`--reveal-${string}`, string | undefined>;

type RevealOptions = {
  direction?: "up" | "down" | "left" | "right";
  duration?: number;
  delay?: number;
  distance?: number;
  threshold?: number;
  mobileDuration?: number;
  mobileDistance?: number;
};

type RevealProps = RevealOptions & {
  as?: "div" | "li" | "section";
  children: ReactNode;
  className?: string;
  id?: string;
  "data-layout"?: string;
  "aria-labelledby"?: string;
};

function Reveal({
  as: Tag = "div",
  children,
  direction,
  duration,
  delay,
  distance,
  threshold,
  mobileDuration,
  mobileDistance,
  staggerItem = false,
  ...props
}: RevealProps & { staggerItem?: boolean }) {
  const style: MotionStyle = {
    "--reveal-duration": duration === undefined ? undefined : `${duration}ms`,
    "--reveal-delay": delay === undefined ? undefined : `${delay}ms`,
    "--reveal-distance": distance === undefined ? undefined : `${distance}px`,
    "--reveal-mobile-duration": mobileDuration === undefined ? undefined : `${mobileDuration}ms`,
    "--reveal-mobile-distance": mobileDistance === undefined ? undefined : `${mobileDistance}px`,
  };

  return (
    <Tag
      {...props}
      data-scroll-reveal=""
      data-scroll-direction={direction}
      data-scroll-threshold={threshold}
      data-scroll-stagger-item={staggerItem ? "" : undefined}
      style={style}
    >
      {children}
    </Tag>
  );
}

export function ScrollReveal(props: RevealProps) {
  return <Reveal {...props} />;
}

export function StaggerContainer({
  as: Tag = "ul",
  children,
  className,
  interval,
}: {
  as?: "ol" | "ul" | "div";
  children: ReactNode;
  className?: string;
  interval?: number;
}) {
  const style: MotionStyle = {
    "--reveal-interval": interval === undefined ? undefined : `${interval}ms`,
  };

  return <Tag className={className} data-scroll-stagger="" style={style}>{children}</Tag>;
}

export function StaggerItem({ as = "li", ...props }: RevealProps) {
  return <Reveal {...props} as={as} staggerItem />;
}
