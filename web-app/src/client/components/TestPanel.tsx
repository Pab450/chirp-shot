import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type FeederStatus } from "../api.js";
import { GUIDE_TEXT, timeAgo } from "../guide/guideText.js";
import type { GuideLanguage } from "../guide/guidePages.js";

const POLL_MS = 5000;

/** Shows when the feeder last sent photos and runs the 10-minute test mode. */
export function TestPanel({ language, now = () => new Date() }: { language: GuideLanguage; now?: () => Date }) {
  const text = GUIDE_TEXT[language];
  const [status, setStatus] = useState<FeederStatus | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => {
    api.feederStatus().then(
      (next) => {
        setStatus(next);
        setError("");
      },
      () => {
        setError(text.serverUnreachable);
      },
    );
  }, [text]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => {
      clearInterval(timer);
    };
  }, [refresh]);

  const testUntil = status?.testModeUntil ? new Date(status.testModeUntil) : null;
  const testRunning = testUntil !== null && testUntil > now();

  const toggle = async () => {
    setBusy(true);
    try {
      if (testRunning) await api.stopTestMode();
      else await api.startTestMode();
      refresh();
    } catch (caught) {
      setError(caught instanceof ApiError && caught.status === 429 ? text.tooManyTries : text.serverUnreachable);
    } finally {
      setBusy(false);
    }
  };

  const clock = (date: Date) => date.toLocaleTimeString(language, { hour: "2-digit", minute: "2-digit" });

  return (
    <section className="test-panel" aria-live="polite">
      <p className="test-panel__contact">
        <span>{text.lastContact}</span>
        <strong>{status?.lastHeardAt ? timeAgo(text, new Date(status.lastHeardAt), now()) : text.never}</strong>
      </p>
      <p className="test-panel__state">
        {testRunning && <span className="listening-dot" aria-hidden="true" />}
        {testRunning ? text.testRunsUntil(clock(testUntil)) : text.testOff}
      </p>
      <button className={`button ${testRunning ? "button--line" : "button--ink"} button--large`} type="button" onClick={() => void toggle()} disabled={busy}>
        {testRunning ? text.stopTest : text.startTest}
      </button>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
