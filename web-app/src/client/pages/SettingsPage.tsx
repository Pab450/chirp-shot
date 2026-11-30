import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { FeederPanel } from "../components/FeederPanel.js";
import { api, ApiError, type Settings, type WhatsAppGroup, type WhatsAppStatus } from "../api.js";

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
      {session === "checking" && <p aria-live="polite">Checking your session…</p>}
      {session === "unreachable" && (
        <p className="notice notice--error" role="alert">
          The server does not answer. Check that it runs, then reload the page.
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
          ? "Too many attempts. Wait 15 minutes, then try again."
          : caught instanceof ApiError && caught.status === 401
            ? "Wrong password. Try again."
            : "The server does not answer. Try again in a moment.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel-form login" onSubmit={(event) => void submit(event)}>
      <p>Sign in to link WhatsApp and tune the feeder. The docs and the 3D model stay public.</p>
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
  "waiting-for-scan": { label: "Not linked", next: "On your phone, open WhatsApp → Settings → Linked devices → Link a device, then scan this code." },
  connected: { label: "Linked", next: "Pick the group that receives the photos." },
  disconnected: { label: "Disconnected", next: "The server reconnects by itself. If this lasts, check its logs." },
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
        setMessage({ kind: "error", text: "Some values are not valid. Check the fields marked below." });
      } else failed(caught);
    } finally {
      setSaving(false);
    }
  };

  const sendTest = () => {
    setMessage(null);
    api.sendTestMessage().then(() => {
      setMessage({ kind: "ok", text: "Test message sent. Check the group." });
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
          The linked number must be a member of the group.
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
          Post only photos where the model sees a bird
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
          Lower lets more photos through, including false alarms. Higher can miss small or blurry birds.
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
          <code>{"{time}"}</code> becomes the time of the visit, for example 10:42.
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
          For example Europe/Paris. Your browser says {Intl.DateTimeFormat().resolvedOptions().timeZone}.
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
