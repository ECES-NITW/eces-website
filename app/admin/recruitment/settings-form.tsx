"use client";

import { useState, type FormEvent } from "react";
import { deadlineInputValue, isRecruitmentOpen } from "@/lib/recruitment-format";

type Settings = { acceptingApplications: boolean; deadline: number | null };

export function RecruitmentSettingsForm({ initialSettings }: { initialSettings: Settings }) {
  const [saved, setSaved] = useState(initialSettings);
  const [acceptingApplications, setAcceptingApplications] = useState(initialSettings.acceptingApplications);
  const [deadline, setDeadline] = useState(deadlineInputValue(initialSettings.deadline));
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const open = isRecruitmentOpen(saved);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch("/api/admin/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acceptingApplications, deadline }),
      });
      const result = await response.json() as { settings?: Settings; error?: string };
      if (!response.ok || !result.settings) {
        setError(result.error ?? "Couldn’t save settings. Please try again.");
        return;
      }
      setSaved(result.settings);
      setStatus("Recruitment settings saved.");
    } catch {
      setError("Couldn’t save settings. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="admin-form" onSubmit={save}>
    <h2>{open ? "Applications are open" : "Applications are closed"}</h2>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="admin-fields">
      <label className="admin-check wide">
        <input type="checkbox" checked={acceptingApplications} disabled={busy}
          onChange={(event) => { setAcceptingApplications(event.target.checked); setStatus(""); }} />
        Accept applications
      </label>
      <label>
        Deadline (IST, optional)
        <input type="datetime-local" value={deadline} disabled={busy}
          onChange={(event) => { setDeadline(event.target.value); setStatus(""); }} />
        <small>Applications close automatically at the deadline. Leave this blank to close them manually.</small>
      </label>
    </div>
    <div className="admin-form-actions">
      <button className="admin-button primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save recruitment settings"}</button>
    </div>
    {status && <p role="status">{status}</p>}
  </form>;
}
