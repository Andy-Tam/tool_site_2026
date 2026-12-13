import { useCallback, useState } from "react";
import { useTranslation } from "../i18n/useTranslation";
import { localizeError } from "../i18n/errors";

/** Shared busy / error / status state for tool actions. */
export function useToolTask() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const run = useCallback(
    async (task: (setStatus: (s: string | null) => void) => Promise<void>) => {
      setBusy(true);
      setError(null);
      setStatus(t("common.processing"));
      try {
        await task(setStatus);
        setStatus(null);
      } catch (err) {
        setStatus(null);
        setError(localizeError(err, t));
      } finally {
        setBusy(false);
      }
    },
    [t],
  );

  return { busy, error, status, setError, setStatus, run };
}
