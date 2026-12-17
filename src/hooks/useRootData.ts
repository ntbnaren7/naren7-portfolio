import { useEffect, useState } from "react";

const readRootData = (key: string) => document.documentElement.dataset[key];

/** Live value of a `data-*` attribute on <html>, e.g. `useRootData("banner")`. */
export function useRootData(key: string) {
  const [value, setValue] = useState(() => readRootData(key));
  useEffect(() => {
    const update = () => setValue(readRootData(key));
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [`data-${key}`],
    });
    update();
    return () => observer.disconnect();
  }, [key]);
  return value;
}
