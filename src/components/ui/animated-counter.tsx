export function AnimatedCounter({ value, formattedValue, exact = false }: { value: number; formattedValue: string; exact?: boolean }) {
  return (
    <span className="animated-counter" aria-hidden="true">
      <span className="animated-counter-reserve">{formattedValue}</span>
      <span className="animated-counter-digits" data-count-to={value}>{formattedValue}</span>
      {!exact && <span className="animated-counter-plus">+</span>}
    </span>
  );
}
