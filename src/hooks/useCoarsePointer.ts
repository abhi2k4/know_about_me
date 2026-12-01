import { useEffect, useState } from "react";

const QUERY = "(hover: none), (pointer: coarse), (max-width: 767px)";

/** True on phones and tablets, where we trade paint-heavy effects for smooth scrolling. */
export const useCoarsePointer = () => {
  const [coarse, setCoarse] = useState(() => typeof window !== "undefined" && window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = () => setCoarse(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return coarse;
};
