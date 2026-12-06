import { useLayoutEffect, useRef } from "react";

/** iOS keeps fixed elements in the layout viewport when its keyboard opens. */
export function useVisibleViewport() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const update = () => {
      const element = ref.current;
      if (!element) return;
      element.style.setProperty("--visible-top", `${viewport?.offsetTop ?? 0}px`);
      element.style.setProperty("--visible-left", `${viewport?.offsetLeft ?? 0}px`);
      element.style.setProperty("--visible-height", `${viewport?.height ?? window.innerHeight}px`);
      element.style.setProperty("--visible-width", `${viewport?.width ?? window.innerWidth}px`);
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return ref;
}
