import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { GROUP_MESSAGES, type MessageLanguage } from "../../shared/groupMessages.js";
import { FeederPanel } from "../components/FeederPanel.js";
import { api, ApiError, IS_DEMO, type Settings, type WhatsAppGroup, type WhatsAppStatus } from "../api.js";
import { useLanguage } from "../i18n/language.js";
import { SETTINGS_TEXT } from "../i18n/settingsText.js";

type Text = (typeof SETTINGS_TEXT)["en"];

type SessionState = "checking" | "signed-out" | "signed-in" | "unreachable";

export function SettingsPage() {
  const [session, setSession] = useState<SessionState>("checking");
  const text = SETTINGS_TEXT[useLanguage().language];

  useEffect(() => {
    document.title = `${text.title} · chirp-shot`;
  }, [text]);

  useEffect(() => {
    api.session().then(
      ({ signedIn }) => {
        setSession(signedIn ? "signed-in" : "signed-out");
      },
      () => {
        setSession("unreachable");
      },
    );
  }, []);

  return (
    <section className="sheet">
      <h1>{text.title}</h1>
      {IS_DEMO && (
        <p className="notice" role="note">
          {session === "signed-in" ? text.demoSignedIn : text.demoSignedOut}
        </p>
      )}
      {session === "checking" && <p aria-live="polite">{text.checking}</p>}
      {session === "unreachable" && (
        <p className="notice notice--error" role="alert">
          {text.unreachable}
        </p>
      )}
      {session === "signed-out" && (
        <LoginForm
          text={text}
          onSignedIn={() => {
            setSession("signed-in");
          }}
        />
      )}
      {session === "signed-in" && (
        <AdminPanels
          text={text}
          onSignedOut={() => {
            setSession("signed-out");
          }}
        />
      )}
    </section>
  );
}

function LoginForm({ text, onSignedIn }: { text: Text; onSignedIn: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.login(password);
      onSignedIn();
    } catch (caught) {
      setError(
        caught instanceof ApiError && caught.status === 429
          ? text.login.tooMany
          : caught instanceof ApiError && caught.status === 401
            ? text.login.wrong
            : text.login.noAnswer,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel-form login" onSubmit={(event) => void submit(event)}>
      <p>{text.login.intro}</p>
      <label htmlFor="password">{text.login.password}</label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "login-error" : undefined}
      />
      {error && (
        <p id="login-error" className="field-error" role="alert">
          {error}
        </p>
      )}
      <button className="button button--ink" type="submit" disabled={busy}>
        {busy ? text.login.submitting : text.login.submit}
      </button>
    </form>
  );
}

function isSettingsField(field: string): field is keyof Settings {
  return field in SETTINGS_TEXT.en.fieldErrors;
}

function AdminPanels({ text, onSignedOut }: { text: Text; onSignedOut: () => void }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [whatsapp, setWhatsapp] = useState<WhatsAppStatus | null>(null);
  const [groups, setGroups] = useState<WhatsAppGroup[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const failed = useCallback((caught: unknown) => {
    if (caught instanceof ApiError && caught.status === 401) {
      onSignedOut();
      return;
    }
    // Server messages are in English: show our own text in the visitor's language.
    setMessage({ kind: "error", text: caught instanceof ApiError && caught.status === 409 ? text.whatsapp.linkFirst : text.genericError });
  }, [onSignedOut, text]);

  useEffect(() => {
    api.settings().then(setSettings, failed);
  }, [failed]);

  // Poll WhatsApp while it is not linked: the QR code changes every few seconds.
  useEffect(() => {
    let stopped = false;
    const refresh = () => {
      api.whatsapp().then((status) => {
        if (stopped) return;
        setWhatsapp(status);
        if (status.state === "connected") api.groups().then(setGroups, failed);
      }, failed);
    };
    refresh();
    const timer = setInterval(refresh, 4000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [failed]);

  if (!settings) return <p aria-live="polite">{text.loading}</p>;

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings({ ...settings, [key]: value });
    setFieldErrors(({ [key]: _removed, ...rest }) => rest);
  };

  const save = async (event: SubmitEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      setSettings(await api.saveSettings(settings));
      setFieldErrors({});
      setMessage({ kind: "ok", text: text.saved });
    } catch (caught) {
      if (caught instanceof ApiError && caught.issues.length > 0) {
        setFieldErrors(Object.fromEntries(caught.issues.map(({ field }) => [field, isSettingsField(field) ? text.fieldErrors[field] : text.genericError])));
        setMessage({ kind: "error", text: text.invalid });
      } else failed(caught);
    } finally {
      setSaving(false);
    }
  };

  const sendTest = () => {
    setMessage(null);
    api.sendTestMessage().then(() => {
      setMessage({ kind: "ok", text: text.whatsapp.testSent });
    }, failed);
  };

  const signOut = () => {
    api.logout().then(onSignedOut, failed);
  };

  const state = whatsapp ? text.whatsapp.states[whatsapp.state] : null;

  return (
    <form className="panel-form admin" onSubmit={(event) => void save(event)} noValidate>
      {message && (
        <p className={`notice notice--${message.kind}`} role={message.kind === "error" ? "alert" : "status"}>
          {message.text}
        </p>
      )}

      <FeederPanel />

      <fieldset>
        <legend>{text.whatsapp.legend}</legend>
        <p className="status-line" aria-live="polite">
          <span className={`status-dot status-dot--${whatsapp?.state ?? "connecting"}`} aria-hidden="true" />
          <strong>{state?.label ?? text.whatsapp.checking}</strong> {state?.next}
        </p>
        {whatsapp?.qrImage && <img className="qr" src={whatsapp.qrImage} width={240} height={240} alt={text.whatsapp.qrAlt} />}
        <label htmlFor="group">{text.whatsapp.group}</label>
        <select
          id="group"
          value={settings.whatsappGroupId}
          disabled={whatsapp?.state !== "connected"}
          onChange={(event) => {
            update("whatsappGroupId", event.target.value);
          }}
          aria-describedby="group-hint"
        >
          <option value="">{text.whatsapp.noGroup}</option>
          {settings.whatsappGroupId && !groups.some((group) => group.id === settings.whatsappGroupId) && (
            <option value={settings.whatsappGroupId}>{text.whatsapp.savedGroup(settings.whatsappGroupId)}</option>
          )}
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        <p id="group-hint" className="hint">
          {text.whatsapp.groupHint}
        </p>
        <FieldError message={fieldErrors["whatsappGroupId"]} />
        <button className="button button--line" type="button" onClick={sendTest} disabled={whatsapp?.state !== "connected" || !settings.whatsappGroupId}>
          {text.whatsapp.sendTest}
        </button>
      </fieldset>

      <fieldset>
        <legend>{text.detection.legend}</legend>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.detectionEnabled}
            onChange={(event) => {
              update("detectionEnabled", event.target.checked);
            }}
          />
          {text.detection.enabled}
        </label>
        <label htmlFor="score">
          {text.detection.minScore} <output htmlFor="score">{Math.round(settings.minBirdScore * 100)} %</output>
        </label>
        <input
          id="score"
          type="range"
          min={0.05}
          max={1}
          step={0.05}
          value={settings.minBirdScore}
          disabled={!settings.detectionEnabled}
          onChange={(event) => {
            update("minBirdScore", Number(event.target.value));
          }}
          aria-describedby="score-hint"
        />
        <p id="score-hint" className="hint">
          {text.detection.hint}
        </p>
        <FieldError message={fieldErrors["minBirdScore"]} />
      </fieldset>

      <fieldset>
        <legend>{text.posting.legend}</legend>
        <label htmlFor="cooldown">{text.posting.cooldown}</label>
        <input
          id="cooldown"
          type="number"
          inputMode="numeric"
          min={0}
          max={1440}
          value={settings.cooldownMinutes}
          onChange={(event) => {
            update("cooldownMinutes", event.target.valueAsNumber);
          }}
          aria-invalid={fieldErrors["cooldownMinutes"] ? true : undefined}
        />
        <FieldError message={fieldErrors["cooldownMinutes"]} />
        <label htmlFor="message-language">{text.posting.language}</label>
        <select
          id="message-language"
          value={settings.messageLanguage}
          onChange={(event) => {
            const next = event.target.value as MessageLanguage;
            const untouched = settings.captionTemplate === GROUP_MESSAGES[settings.messageLanguage].defaultCaption;
            // A caption the owner never edited follows the language; a custom one stays.
            setSettings({ ...settings, messageLanguage: next, captionTemplate: untouched ? GROUP_MESSAGES[next].defaultCaption : settings.captionTemplate });
          }}
        >
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
        <label htmlFor="caption">{text.posting.caption}</label>
        <input
          id="caption"
          type="text"
          maxLength={200}
          value={settings.captionTemplate}
          onChange={(event) => {
            update("captionTemplate", event.target.value);
          }}
          aria-describedby="caption-hint"
          aria-invalid={fieldErrors["captionTemplate"] ? true : undefined}
        />
        <p id="caption-hint" className="hint">
          <code>{text.posting.captionHint[0]}</code>
          {text.posting.captionHint[1]}
        </p>
        <FieldError message={fieldErrors["captionTemplate"]} />
        <label htmlFor="timezone">{text.posting.timeZone}</label>
        <input
          id="timezone"
          type="text"
          value={settings.timeZone}
          onChange={(event) => {
            update("timeZone", event.target.value);
          }}
          aria-describedby="timezone-hint"
          aria-invalid={fieldErrors["timeZone"] ? true : undefined}
        />
        <p id="timezone-hint" className="hint">
          {text.posting.timeZoneHint(Intl.DateTimeFormat().resolvedOptions().timeZone)}
        </p>
        <FieldError message={fieldErrors["timeZone"]} />
      </fieldset>

      <div className="admin__actions">
        <button className="button button--ink" type="submit" disabled={saving}>
          {saving ? text.saving : text.save}
        </button>
        <button className="button button--quiet" type="button" onClick={signOut}>
          {text.signOut}
        </button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message: string | undefined }) {
  return message ? <p className="field-error">{message}</p> : null;
}
