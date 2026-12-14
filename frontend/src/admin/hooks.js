import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "../lib/api";

export function useResource(path) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(
    async (signal) => {
      setLoading(true);
      try {
        const data = await api.get(path, { signal });
        setItems(data);
        setError("");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [path],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { items, setItems, loading, error, reload: () => load() };
}

export function useStats(enabled = true) {
  const [stats, setStats] = useState(null);
  const refresh = useCallback(async () => {
    try {
      setStats(await api.get("/admin/stats"));
    } catch {
      /* surface elsewhere */
    }
  }, []);
  useEffect(() => {
    if (!enabled) {
      setStats(null);
      return;
    }
    refresh();
  }, [enabled, refresh]);
  return { stats, refresh };
}
