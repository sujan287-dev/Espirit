import { useEffect, useRef } from "react";
import { hasFinePointer } from "./reduced";

type PointerFx = typeof import("./pointer");

/**
 * Attaches a pointer gesture from pointer.ts to the returned ref's element, on devices with a fine pointer only.
 * The gesture code is fetched after first paint; if it never arrives the element simply stays still.
 * `attach` is read once, on mount.
 */
export function usePointerEffect<T extends HTMLElement>(attach: (fx: PointerFx, el: T) => () => void) {
  const ref = useRef<T>(null);
  const attachOnce = useRef(attach);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasFinePointer()) return;
    let alive = true;
    let detach: (() => void) | undefined;
    import("./pointer")
      .then((fx) => {
        if (alive) detach = attachOnce.current(fx, el);
      })
      .catch(() => {});
    return () => {
      alive = false;
      detach?.();
    };
  }, []);

  return ref;
}
