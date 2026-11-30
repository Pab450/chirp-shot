import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { GROUP_MESSAGES, type MessageLanguage } from "../../shared/groupMessages.js";
import { FeederPanel } from "../components/FeederPanel.js";
import { api, ApiError, IS_DEMO, type Settings, type WhatsAppGroup, type WhatsAppStatus } from "../api.js";

type SessionState = "checking" | "signed-out" | "signed-in" | "unreachable";

export function SettingsPage() {
  const [session, setSession] = useState<SessionState>("checking");

  useEffect(() => {
    document.title = "Settings · chirp-shot";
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
      <h1>Settings</h1>
      {IS_DEMO && (
        <p className="notice" role="note">
          {session === "signed-in" ? "Demo: nothing is saved. Reload to start again." : "Demo: any password works."}
        </p>
      )}
      {session === "checking" && <p aria-live="polite">Checking your session…</p>}
      {session === "unreachable" && (
        <p className="notice notice--error" role="alert">
          No answer from the server. Start it, then reload.
        </p>
      )}
      {session === "signed-out" && (
        <LoginForm
          onSignedIn={() => {
            setSession("signed-in");
          }}
        />
      )}
      {session === "signed-in" && (
        <AdminPanels
          onSignedOut={() => {
            setSession("signed-out");
          }}
        />
      )}
    </section>
  );
}

function LoginForm({ onSignedIn }: { onSignedIn: () => void }) {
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
          ? "Too many attempts. Wait 15 minutes."
          : caught instanceof ApiError && caught.status === 401
            ? "Wrong password. Try again."
            : "No answer from the server. Try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel-form login" onSubmit={(event) => void submit(event)}>
      <p>Sign in to link WhatsApp and change the settings.</p>
      <label htmlFor="password">Admin password</label>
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
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

const STATE_TEXT: Record<WhatsAppStatus["state"], { label: string; next: string }> = {
  connecting: { label: "Connecting", next: "Wait a few seconds." },
  "waiting-for-scan": { label: "Not linked", next: "In WhatsApp: Settings → Linked devices → Link a device. Scan this code." },
  connected: { label: "Linked", next: "Pick the group." },
  disconnected: { label: "Disconnected", next: "The server reconnects by itself." },
};

function AdminPanels({ onSignedOut }: { onSignedOut: () => void }) {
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
    setMessage({ kind: "error", text: caught instanceof Error ? caught.message : "Something went wrong." });
  }, [onSignedOut]);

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

  if (!settings) return <p aria-live="polite">Loading settings…</p>;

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
      setMessage({ kind: "ok", text: "Settings saved." });
    } catch (caught) {
      if (caught instanceof ApiError && caught.issues.length > 0) {
        setFieldErrors(Object.fromEntries(caught.issues.map((issue) => [issue.field, issue.message])));
        setMessage({ kind: "error", text: "Some values are wrong. See the marked fields." });
      } else failed(caught);
    } finally {
      setSaving(false);
    }
  };

  const sendTest = () => {
    setMessage(null);
    api.sendTestMessage().then(() => {
      setMessage({ kind: "ok", text: "Test message sent." });
    }, failed);
  };

  const signOut = () => {
    api.logout().then(onSignedOut, failed);
  };

  const state = whatsapp ? STATE_TEXT[whatsapp.state] : null;

  return (
    <form className="panel-form admin" onSubmit={(event) => void save(event)} noValidate>
      {message && (
        <p className={`notice notice--${message.kind}`} role={message.kind === "error" ? "alert" : "status"}>
          {message.text}
        </p>
      )}

      <FeederPanel />

      <fieldset>
        <legend>WhatsApp</legend>
        <p className="status-line" aria-live="polite">
          <span className={`status-dot status-dot--${whatsapp?.state ?? "connecting"}`} aria-hidden="true" />
          <strong>{state?.label ?? "Checking"}</strong> {state?.next}
        </p>
        {whatsapp?.qrImage && <img className="qr" src={whatsapp.qrImage} width={240} height={240} alt="QR code to link the feeder to WhatsApp" />}
        <label htmlFor="group">Group that receives the photos</label>
        <select
          id="group"
          value={settings.whatsappGroupId}
          disabled={whatsapp?.state !== "connected"}
          onChange={(event) => {
            update("whatsappGroupId", event.target.value);
          }}
          aria-describedby="group-hint"
        >
          <option value="">No group selected</option>
          {settings.whatsappGroupId && !groups.some((group) => group.id === settings.whatsappGroupId) && (
            <option value={settings.whatsappGroupId}>Saved group ({settings.whatsappGroupId})</option>
          )}
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        <p id="group-hint" className="hint">
          The linked number must be in the group.
        </p>
        <FieldError message={fieldErrors["whatsappGroupId"]} />
        <button className="button button--line" type="button" onClick={sendTest} disabled={whatsapp?.state !== "connected" || !settings.whatsappGroupId}>
          Send a test message
        </button>
      </fieldset>

      <fieldset>
        <legend>Bird detection</legend>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.detectionEnabled}
            onChange={(event) => {
              update("detectionEnabled", event.target.checked);
            }}
          />
          Post only photos with a bird
        </label>
        <label htmlFor="score">
          Minimum confidence: <output htmlFor="score">{Math.round(settings.minBirdScore * 100)} %</output>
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
          Lower: more photos, more mistakes. Higher: fewer mistakes, missed birds.
        </p>
        <FieldError message={fieldErrors["minBirdScore"]} />
      </fieldset>

      <fieldset>
        <legend>Posting</legend>
        <label htmlFor="cooldown">Minutes between two posts</label>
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
        <label htmlFor="message-language">Message language</label>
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
        <label htmlFor="caption">Caption</label>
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
          <code>{"{time}"}</code> becomes the visit time, e.g. 10:42.
        </p>
        <FieldError message={fieldErrors["captionTemplate"]} />
        <label htmlFor="timezone">Time zone</label>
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
          E.g. Europe/Paris. Yours: {Intl.DateTimeFormat().resolvedOptions().timeZone}.
        </p>
        <FieldError message={fieldErrors["timeZone"]} />
      </fieldset>

      <div className="admin__actions">
        <button className="button button--ink" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save settings"}
        </button>
        <button className="button button--quiet" type="button" onClick={signOut}>
          Sign out
        </button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message: string | undefined }) {
  return message ? <p className="field-error">{message}</p> : null;
}
