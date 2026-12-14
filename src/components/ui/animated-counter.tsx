export function AnimatedCounter({ value, formattedValue }: { value: number; formattedValue: string }) {
  return (
    <span className="animated-counter" aria-hidden="true">
      <span className="animated-counter-reserve">{formattedValue}</span>
      <span className="animated-counter-digits" data-count-to={value}>{formattedValue}</span>
      <span className="animated-counter-plus">+</span>
    </span>
  );
}
