export function BrandMascot({ pose = "peek" }: { pose?: "peek" | "success" }) {
  const success = pose === "success";
  return (
    <svg className={success ? "brand-mascot brand-mascot--success" : "brand-mascot"} viewBox="0 0 52 46" aria-hidden="true" focusable="false">
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          className="brand-mascot-tail"
          d="M27 34c3.4-3.1 4.8-11.6 10.4-17.9 3.1-3.4 7.1-5.8 10.2-4.7 2.8 1 2.8 4.6 1.2 7.6-3.4 6.3-12 11.3-18 16.7Z"
        />
        <path className="brand-mascot-detail" d="m33.2 28.5 4 1m-.2-6.5 5 1.1m-.2-6.6 4.6 1.3m-7.8 8.7 4.9-7.3" />
        <path className="brand-mascot-coat" d="M14.4 25.6c-5.5 2.5-7.1 7.6-3.8 11 3.4 3.6 12.3 4.5 17.2 1.2 4.3-2.8 4.7-8.2.7-11.6-3.2-2.8-9.8-2.6-14.1-.6Z" />
        <path className="brand-mascot-cream" d="M17.3 29c-3.3 1.7-3.7 5.7-1 7.5 2.6 1.8 6.9 1.5 9-1.1 1.8-2.3.5-5.7-1.7-6.6-1.9-.8-4.5-.7-6.3.2Z" />
        {success && (
          <g className="mascot-success-arm">
            <path className="brand-mascot-coat" d="M14.7 31.1c-2.7-1.1-5.4-3.2-7-6.4l-4 .8c1.5 4.6 4.4 8 8.5 9.6 2.7 1 4.5-2.4 2.5-4Z" />
            <g className="mascot-success-paw">
              <path className="brand-mascot-paws mascot-success-thumb" d="M3.6 23c.1-1.8-.4-4 .4-5.5.5-1 1.9-1 2.3.1.4 1.2.1 3.1.7 4.8l-.7 1.3Z" />
              <path className="brand-mascot-paws" d="M3.7 21.7c1.1 0 1.5.6 2.3.4 1-.6 2.4-.3 2.7.7.4 1.5-.6 3.1-2.2 3.6-2.5.8-4.8-1-4.8-2.7 0-1.1.7-1.9 2-2Z" />
              <path className="brand-mascot-detail" d="M6.2 23.7c.6-.1 1-.2 1.4-.5" />
            </g>
          </g>
        )}
        <g className="brand-mascot-head">
          <circle className="brand-mascot-coat" cx="10.8" cy="11.5" r="4.4" />
          <circle className="brand-mascot-coat" cx="29.2" cy="10.9" r="4.4" />
          <circle className="brand-mascot-cream" cx="10.8" cy="11.5" r="2" />
          <circle className="brand-mascot-cream" cx="29.2" cy="10.9" r="2" />
          <path
            className="brand-mascot-coat"
            d="M6.4 21.5c-.1-7.6 5.9-12.8 13.6-12.8 7.8 0 14.1 5.1 14 12.6-.1 6.8-5.7 10.3-13.7 10.3-8.4 0-13.8-3.7-13.9-10.1Z"
          />
          <path className="brand-mascot-cream" d="M11.5 23.7c.7-2.3 4.8-3.2 8.7-.8 3.8-2.5 7.7-1.8 8.5.5.9 2.7-2.9 5.2-8.4 5.2-5.7 0-9.6-2.3-8.8-4.9Z" />
          <ellipse className="brand-mascot-ink" cx="14.1" cy="19" rx="1.6" ry="2.1" />
          <ellipse className="brand-mascot-ink" cx="26.1" cy="18.8" rx="1.6" ry="2.1" />
          <circle className="brand-mascot-cream" cx="13.7" cy="18.3" r=".5" />
          <circle className="brand-mascot-cream" cx="25.7" cy="18.1" r=".5" />
          <path className="brand-mascot-paws" d="M17.5 25.9h5.4v3.4c0 1.1-2.6 1.3-2.7.1-.2 1.2-2.7 1-2.7-.1Z" />
          <path className="brand-mascot-ink" d="M17.8 22.3c0-.9 4.8-1 4.9-.1.2 1-1.7 2.5-2.5 2.5-.8 0-2.6-1.4-2.4-2.4Z" />
          {success && <path className="brand-mascot-detail mascot-success-smile" d="M14.4 24.1c.6 1.2 1.8 1.9 3.2 1.8m5.3 0c1.4 0 2.5-.7 3-1.8" />}
          <path className="brand-mascot-detail" d="M17.6 25.9c.9.4 2 .2 2.6-.4.6.6 1.8.8 2.7.4m-2.7 1v2.5" />
        </g>
        <g className="brand-mascot-brush">
          <path className="brand-mascot-handle" d="m28.4 38.1 9.1-18" />
          <path className="brand-mascot-paws" d="m36.1 21.9 2.1-4.4 2.4 1.1-2.4 4.2Z" />
          <path className="brand-mascot-bristles" d="M38.1 17.7c.5-2.7 2.6-3.6 5.2-4.1-.4 2.9-1.2 4.7-3.1 5.4Z" />
        </g>
        {!success && <path className="brand-mascot-paws" d="M12.4 32c1.7-1.2 4.7-.8 5.3.9.5 1.6-1 2.9-3.3 2.6-2-.2-3.6-2.1-2-3.5Z" />}
        <path className="brand-mascot-paws" d="M25.4 32c1.6-1.3 4.8-.9 5.4.7.7 1.5-.7 2.9-3 2.7-2.3-.2-4.1-2-2.4-3.4Z" />
      </g>
    </svg>
  );
}
