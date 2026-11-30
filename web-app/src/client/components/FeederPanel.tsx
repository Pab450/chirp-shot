import { useEffect, useState } from "react";
import { api, type FeederStatus } from "../api.js";
import { GUIDE_TEXT, timeAgo } from "../guide/guideText.js";
import { useLanguage } from "../i18n/language.js";
import { SETTINGS_TEXT } from "../i18n/settingsText.js";
import { TestPanel } from "./TestPanel.js";

const QUIET_DAYS = 3;

/** What the feeder did last, its photo, and the test mode, for the owner. */
export function FeederPanel({ now = () => new Date() }: { now?: () => Date }) {
  const [status, setStatus] = useState<FeederStatus | null>(null);
  const { language } = useLanguage();
  const text = SETTINGS_TEXT[language].feeder;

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
      <legend>{text.legend}</legend>
      {last && heardAt ? (
        <div className="feeder__last">
          <img className="feeder__photo" src={api.lastPhotoUrl(last.receivedAt)} alt={text.photoAlt} width={320} height={240} />
          <div>
            <p className="feeder__when">
              {text.lastPhotos} <strong>{timeAgo(GUIDE_TEXT[language], heardAt, now())}</strong>
              {last.testMode ? text.testMode : ""}
            </p>
            <p>{text.result(last.result)}</p>
            {quiet && <p className="notice notice--error">{text.quiet(QUIET_DAYS)}</p>}
          </div>
        </div>
      ) : (
        <p>{text.noPhoto}</p>
      )}
      <TestPanel language={language} />
    </fieldset>
  );
}
