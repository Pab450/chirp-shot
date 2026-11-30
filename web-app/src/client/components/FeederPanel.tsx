import { useEffect, useState } from "react";
import { api, type FeederStatus, type SightingResult } from "../api.js";
import { GUIDE_TEXT, timeAgo } from "../guide/guideText.js";
import { TestPanel } from "./TestPanel.js";

const QUIET_DAYS = 3;

export function describeResult(result: SightingResult): string {
  switch (result.status) {
    case "sent":
      return result.birdScore === null ? "Posted to the group." : `Posted to the group (bird seen, ${Math.round(result.birdScore * 100)} % sure).`;
    case "failed":
      return `Not posted: an error happened (${result.error}). Check the server logs.`;
    case "skipped":
      return {
        cooldown: "Not posted: another photo went out a few minutes before (cooldown).",
        "no-bird": "Not posted: the model saw no bird.",
        "no-group": "Not posted: no WhatsApp group is chosen.",
        "whatsapp-offline": "Not posted: WhatsApp is not linked.",
      }[result.reason];
  }
}

/** What the feeder did last, its photo, and the test mode, for the owner. */
export function FeederPanel({ now = () => new Date() }: { now?: () => Date }) {
  const [status, setStatus] = useState<FeederStatus | null>(null);

  useEffect(() => {
    let stopped = false;
    const refresh = () => {
      api.feederStatus().then(
        (next) => {
          if (!stopped) setStatus(next);
        },
        () => undefined, // the WhatsApp panel already reports an unreachable server
      );
    };
    refresh();
    const timer = setInterval(refresh, 10_000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

  const last = status?.lastSighting ?? null;
  const heardAt = status?.lastHeardAt ? new Date(status.lastHeardAt) : null;
  const quiet = heardAt !== null && now().getTime() - heardAt.getTime() > QUIET_DAYS * 24 * 60 * 60_000;

  return (
    <fieldset className="feeder">
      <legend>Feeder</legend>
      {last && heardAt ? (
        <div className="feeder__last">
          <img className="feeder__photo" src={`/api/feeder/last-photo?at=${encodeURIComponent(last.receivedAt)}`} alt="Sharpest photo of the last visit" width={320} height={240} />
          <div>
            <p className="feeder__when">
              Last photos received <strong>{timeAgo(GUIDE_TEXT.en, heardAt, now())}</strong>
              {last.testMode ? " (test mode)" : ""}
            </p>
            <p>{describeResult(last.result)}</p>
            {quiet && <p className="notice notice--error">Quiet for more than {QUIET_DAYS} days. Check the seeds, then the battery.</p>}
          </div>
        </div>
      ) : (
        <p>No photo received yet. Wake the feeder by waving in front of its motion sensor.</p>
      )}
      <TestPanel language="en" />
    </fieldset>
  );
}
