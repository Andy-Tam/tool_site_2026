import { useCallback, useState } from "react";
import { locale } from "../config/locale";
import { toolErrorMessage } from "../utils/pdf";

/** Shared busy / error / status state for tool actions. */
export function useToolTask() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const run = useCallback(
    async (task: (setStatus: (s: string | null) => void) => Promise<void>) => {
      setBusy(true);
      setError(null);
      setStatus(locale.common.processing);
      try {
        await task(setStatus);
        setStatus(null);
      } catch (err) {
        setStatus(null);
        setError(toolErrorMessage(err));
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  return { busy, error, status, setError, setStatus, run };
}
