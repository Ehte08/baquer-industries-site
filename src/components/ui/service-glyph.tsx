/**
 * A schematic per service, so the three cards can be told apart before a
 * word is read.
 *
 * Websites, web apps and machine learning are wildly different kinds of
 * work, and the cards were the same shape, same colour, same type, same
 * structure: the only thing distinguishing them was the sentences inside.
 * On a page whose owner says nobody reads, that is the wrong place to put
 * the difference.
 *
 * Drawn as technical line work rather than illustration. Thin strokes, no
 * fills except one element in brand red, which is the same language as the
 * rest of the site rather than a set of borrowed icons.
 */

export type ServiceGlyphKind = "site" | "app" | "ml";

const PATHS: Record<ServiceGlyphKind, JSX.Element> = {
  // A page: chrome, a red headline, two lines of copy.
  site: (
    <>
      <rect x="1" y="1" width="38" height="26" />
      <path d="M1 7.5h38" />
      <rect
        x="6"
        y="11.5"
        width="13"
        height="3"
        className="fill-brand stroke-none"
      />
      <path d="M6 19h22M6 23h13" />
    </>
  ),
  // A dashboard: sidebar, panels, one of them live.
  app: (
    <>
      <rect x="1" y="1" width="38" height="26" />
      <path d="M13 1v26" />
      <path d="M4.5 7.5h5M4.5 12h5M4.5 16.5h5" />
      <rect
        x="17"
        y="6"
        width="8"
        height="6.5"
        className="fill-brand stroke-none"
      />
      <rect x="28" y="6" width="7" height="6.5" />
      <rect x="17" y="16.5" width="18" height="5.5" />
    </>
  ),
  // A model: inputs, a hidden layer, one output.
  ml: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="5" cy="14" r="2" />
      <circle cx="5" cy="22" r="2" />
      <circle cx="20" cy="10" r="2" />
      <circle cx="20" cy="18" r="2" />
      <circle cx="35" cy="14" r="2" className="fill-brand stroke-brand" />
      <path d="M7 6.8l11 2.6M7 13.2l11-2.6M7 14.8l11 2.6M7 21.2l11-2.6M22 10.8l11 2.6M22 17.2l11-2.6" />
    </>
  ),
};

export function ServiceGlyph({
  kind,
  className,
}: {
  kind: ServiceGlyphKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 28"
      fill="none"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[kind]}
    </svg>
  );
}
