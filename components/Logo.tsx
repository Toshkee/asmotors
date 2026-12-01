/**
 * AS MOTORS wordmark, rebuilt from measurements of the showroom sign
 * (cap height = 100 units; verticals ~21, horizontals ~18). Matches the sign's
 * cut-outs: open A with a short crossbar running into the S, the M's detached
 * right stem, the T's floating bar, the R's short stem and the slanted S ends.
 * Sized by font-size (height = 1em), so `text-[15px]` etc. set its size.
 */
export function Logo({
  className = "",
  asClassName = "",
  motorsClassName = "",
}: {
  className?: string;
  asClassName?: string;
  motorsClassName?: string;
}) {
  return (
    <svg
      viewBox="-1.5 -2 773.5 105"
      role="img"
      aria-label="AS Motors"
      className={`block h-[1em] w-auto shrink-0 select-none ${className}`}
    >
      <g fillRule="evenodd" className={`fill-brand ${asClassName}`}>
        {/* A */}
        <path d="M-1.3 100 L42.7 0 L61.1 0 L108.1 100 L86.9 100 L52.2 26.3 L52.2 26.3 L38 58.6 L54 63.5 L63.1 78 L29.5 78 L19.8 100 Z" />
        {/* S */}
        <path d="M167.3 0 H116.6 A29 29 0 0 0 87.6 29 A29 29 0 0 0 99.9 52.7 L143.7 66.3 A7.9 10.4 0 0 1 137.6 83.3 H96 L88.3 101.5 H137.6 A29 29 0 0 0 153.4 48.2 L118.7 37.4 A7.8 9.8 0 0 1 116.6 18.2 H159.7 Z" />
      </g>
      <g fillRule="evenodd" className={`fill-white ${motorsClassName}`}>
        {/* M */}
        <path d="M175 0 L191.6 0 L231.4 62.2 L251.9 25.9 L256.3 22.6 L256.3 54.5 L236.6 89.4 L227.1 89.4 L196 40.8 L196 100 L175 100 Z" />
        {/* M (right stem) */}
        <path d="M265.9 0 L285.6 0 L285.6 100 L265.9 100 Z" />
        {/* O */}
        <path d="M296.2 50.6 A54.55 52.4 0 1 0 405.3 50.6 A54.55 52.4 0 1 0 296.2 50.6 Z M317.4 50.2 A33.35 33.5 0 1 1 384.1 50.2 A33.35 33.5 0 1 1 317.4 50.2 Z" />
        {/* T */}
        <path d="M400.8 0 L485.6 0 L485.6 16.7 L400.8 16.7 Z M433.1 27.3 L453.8 27.3 L453.8 100 L433.1 100 Z" />
        {/* O */}
        <path d="M482.6 50.6 A54.55 52.4 0 1 0 591.7 50.6 A54.55 52.4 0 1 0 482.6 50.6 Z M503.8 50.2 A33.35 33.5 0 1 1 570.5 50.2 A33.35 33.5 0 1 1 503.8 50.2 Z" />
        {/* R */}
        <path d="M600.8 0 H655 A32.1 34 0 0 1 687.1 34 A32.1 32.6 0 0 1 664.8 65 L689.3 100 H665.5 L633.6 54.4 H648 A17.5 18.1 0 0 0 648 18.2 H622 V54.6 H600.8 Z" />
        {/* S */}
        <path d="M771.4 0 H720.7 A29 29 0 0 0 691.7 29 A29 29 0 0 0 704 52.7 L747.8 66.3 A7.9 10.4 0 0 1 741.7 83.3 H700.1 L692.4 101.5 H741.7 A29 29 0 0 0 757.5 48.2 L722.8 37.4 A7.8 9.8 0 0 1 720.7 18.2 H763.8 Z" />
      </g>
    </svg>
  );
}
