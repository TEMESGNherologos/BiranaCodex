import { useEffect, useState } from "react";
import { loadBible, type BibleData } from "@/lib/bible";

export function useBibleData() {
  const [data, setData] = useState<BibleData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    loadBible()
      .then((next) => {
        if (live) setData(next);
      })
      .catch((err: unknown) => {
        if (live) setError(err instanceof Error ? err.message : "Could not open the Bible.");
      });
    return () => {
      live = false;
    };
  }, []);
  return { data, error, retry: () => { setError(""); setData(null); void loadBible().then(setData).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not open the Bible.")); } };
}
