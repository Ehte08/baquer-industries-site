import { useEffect, useState } from "react";

/**
 * Subscribe to a media query from React.
 *
 * Used so layout alternatives can be *rendered* one at a time rather than
 * both rendered and one hidden with CSS. For presentational markup hiding is
 * fine, but anything holding state or reachable by a screen reader should
 * exist once: two mounted copies drift apart, duplicate their element ids,
 * and read back to assistive tech twice.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}
