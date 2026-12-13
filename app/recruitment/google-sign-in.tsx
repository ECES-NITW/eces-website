"use client";

import { useEffect, useRef, useState } from "react";
import type { RecruitmentApplicant } from "@/lib/recruitment-format";
import styles from "./recruitment.module.css";

type GoogleSignIn = {
  initialize(options: {
    client_id: string;
    hd: string;
    nonce: string;
    ux_mode: "popup";
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(element: HTMLElement, options: { theme: "outline"; size: "large"; text: "signin_with" }): void;
};

let googleScript: Promise<GoogleSignIn> | undefined;

function loadGoogleSignIn() {
  const browser = window as Window & { google?: { accounts: { id: GoogleSignIn } } };
  const loaded = browser.google?.accounts.id;
  if (loaded) return Promise.resolve(loaded);
  googleScript ??= new Promise<GoogleSignIn>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      const signIn = browser.google?.accounts.id;
      if (signIn) resolve(signIn);
      else reject(new Error("Google sign-in couldn’t load."));
    };
    script.onerror = () => reject(new Error("Google sign-in couldn’t load."));
    document.head.appendChild(script);
  }).catch((error) => {
    googleScript = undefined;
    document.querySelector('script[src="https://accounts.google.com/gsi/client"]')?.remove();
    throw error;
  });
  return googleScript;
}

export function GoogleSignInButton({ clientId, hostedDomain, rollNumber, onVerified }: {
  clientId: string;
  hostedDomain: string;
  rollNumber?: string;
  onVerified: (applicant: RecruitmentApplicant) => void;
}) {
  const button = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const container = button.current;
    if (!container) return;
    const controller = new AbortController();
    let active = true;
    let verifying = false;
    const url = "/api/recruitment/verify";

    const verify = async ({ credential }: { credential: string }) => {
      if (!active || verifying) return;
      verifying = true;
      setBusy(true);
      setError("");
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential, rollNumber }),
        });
        if (!active) return;
        if (response.ok) {
          const applicant = await response.json() as RecruitmentApplicant;
          if (active) onVerified(applicant);
        } else {
          const result = await response.json() as { error: string };
          setError(result.error);
          if (response.status === 401) {
            container.replaceChildren();
            setReady(false);
          }
        }
      } catch {
        if (active) setError("We couldn’t verify your sign-in. Check your connection and try again.");
      } finally {
        verifying = false;
        if (active) setBusy(false);
      }
    };

    Promise.all([loadGoogleSignIn(), fetch(url, { signal: controller.signal }).then(async (response) => {
      const result = await response.json() as { nonce?: string; error?: string };
      if (!response.ok || !result.nonce) throw new Error(result.error ?? "Google sign-in couldn’t start.");
      return result.nonce;
    })]).then(([google, nonce]) => {
      if (!active) return;
      google.initialize({ client_id: clientId, hd: hostedDomain, nonce, ux_mode: "popup", callback: verify });
      container.replaceChildren();
      google.renderButton(container, { theme: "outline", size: "large", text: "signin_with" });
      setReady(true);
    }).catch((error: unknown) => {
      if (active) setError(error instanceof Error ? error.message : "Google sign-in couldn’t start.");
    });

    return () => {
      active = false;
      controller.abort();
      container.replaceChildren();
    };
  }, [attempt, clientId, hostedDomain, onVerified, rollNumber]);

  return <div className={styles.googleSignIn}>
    {error && <p className={styles.error} role="alert">{error}</p>}
    {!ready && !error && <p role="status">Loading Google sign-in…</p>}
    {busy && <p role="status">Verifying your institute account…</p>}
    {!ready && error && <button type="button" className={styles.secondary} onClick={() => {
      setError("");
      setAttempt(attempt + 1);
    }}>Try again</button>}
    <div ref={button} hidden={busy} />
  </div>;
}
