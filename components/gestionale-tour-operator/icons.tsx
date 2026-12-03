/* eslint-disable @next/next/no-img-element -- same markup as the original page */
/* Small drawings repeated in the page, as in the original. */

const STAR = "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z";

export function Stars({ size }: { size: number }) {
  return Array.from({ length: 5 }, (_, i) => (
    <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="#FFB400" aria-hidden="true">
      <path d={STAR} />
    </svg>
  ));
}

export function Arrow() {
  return (
    <svg
      className="arr"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function FlagUsa() {
  return (
    <svg viewBox="0 0 30 20" width="16" height="11" aria-hidden="true">
      <rect width="30" height="20" fill="#B22234" />
      <g fill="#fff">
        <rect y="3" width="30" height="1.6" />
        <rect y="6.1" width="30" height="1.6" />
        <rect y="9.2" width="30" height="1.6" />
        <rect y="12.3" width="30" height="1.6" />
        <rect y="15.4" width="30" height="1.6" />
      </g>
      <rect width="13" height="10.8" fill="#3C3B6E" />
    </svg>
  );
}

function FlagItaly() {
  return (
    <svg viewBox="0 0 30 20" width="16" height="11" aria-hidden="true">
      <rect width="10" height="20" fill="#009246" />
      <rect x="10" width="10" height="20" fill="#fff" />
      <rect x="20" width="10" height="20" fill="#CE2B37" />
    </svg>
  );
}

const IMG = "/images/gestionale-tour-operator";

/** A customer's round photo with the flag of their country. */
export function Avatar({
  src,
  flag,
  size,
  fade,
}: {
  src: string;
  flag: "usa" | "italy";
  size: number;
  fade?: boolean;
}) {
  return (
    <span className="av">
      <span className="ph">
        <img
          className={fade ? "fade" : undefined}
          src={`${IMG}/${src}`}
          alt=""
          width={size}
          height={size}
        />
      </span>
      <i className="fl">{flag === "usa" ? <FlagUsa /> : <FlagItaly />}</i>
    </span>
  );
}
