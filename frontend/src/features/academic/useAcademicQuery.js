import { useEffect, useState } from "react";
import { useAuth } from "../../app/AuthContext";

/** Hủy request cũ, bỏ response trễ và xóa phiên khi bất kỳ API học tập trả 401. */
export function useAcademicQuery(load, args = {}) {
  const { clearSession } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({
    loading: true,
    data: null,
    error: null,
  });
  const serialized = JSON.stringify(args);
  const key = `${serialized}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    async function fetchData() {
      try {
        const data = await load(JSON.parse(serialized), {
          signal: controller.signal,
        });
        if (!controller.signal.aborted)
          setResult({ key, loading: false, data, error: null });
      } catch (error) {
        if (controller.signal.aborted || error.name === "AbortError") return;
        if (error.code === "UNAUTHENTICATED" || error.status === 401) {
          clearSession();
          return;
        }
        setResult({ key, loading: false, data: null, error });
      }
    }
    fetchData();
    return () => controller.abort();
  }, [load, serialized, key, clearSession]);

  return {
    ...(result.key === key
      ? result
      : { loading: true, data: null, error: null }),
    retry: () => setAttempt((value) => value + 1),
  };
}
