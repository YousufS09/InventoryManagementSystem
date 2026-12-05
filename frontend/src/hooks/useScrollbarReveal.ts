import { useEffect } from "react";

const HIDE_DELAY_MS = 900;

/** Shows an element's scrollbar while it scrolls and hides it shortly after it stops. */
export function useScrollbarReveal() {
  useEffect(() => {
    const timers = new Map<Element, number>();

    const handleScroll = (event: Event) => {
      const target =
        event.target === document ? document.documentElement : (event.target as Element | null);
      if (!target?.classList) return;

      target.classList.add("is-scrolling");
      window.clearTimeout(timers.get(target));
      timers.set(
        target,
        window.setTimeout(() => {
          target.classList.remove("is-scrolling");
          timers.delete(target);
        }, HIDE_DELAY_MS)
      );
    };

    // Capture phase, because scroll events from inner elements don't bubble.
    document.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", handleScroll, { capture: true });
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);
}
