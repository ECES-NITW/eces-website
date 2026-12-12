"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */
import { ArrowRight, Check } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  recruitmentAnswerLimit, recruitmentDetailsSchema, recruitmentEmailError,
  recruitmentQuestions, recruitmentResponsesSchema, recruitmentRoles, recruitmentSections,
  recruitmentTeamRoles, rollFromInstituteEmail, teamQuestionIndex,
} from "@/lib/recruitment-format";
import styles from "./recruitment.module.css";

const steps = ["Your details", "Your responses", "Review and submit"];

export function RecruitmentForm() {
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState({ name: "", email: "", section: "", phone: "", preferredRoles: [] as string[] });
  const [answers, setAnswers] = useState<string[]>(() => recruitmentQuestions.map(() => ""));
  const [teamRole, setTeamRole] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorBox = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);

  const rollNumber = rollFromInstituteEmail(details.email);
  const emailError = rollNumber || emailTouched ? recruitmentEmailError(details.email) : undefined;

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  function goTo(next: number) {
    setError("");
    moved.current = true;
    setStep(next);
  }

  function reportError(message: string) {
    setError(message);
    requestAnimationFrame(() => errorBox.current?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (step === 0) {
      const result = recruitmentDetailsSchema.safeParse(details);
      if (!result.success) {
        setEmailTouched(true);
        reportError(result.error.issues[0].message);
        return;
      }
      setDetails(result.data);
      goTo(1);
      return;
    }
    if (step === 1) {
      const result = recruitmentResponsesSchema.safeParse({ answers, teamRole });
      if (!result.success) {
        const issue = result.error.issues[0];
        const index = issue.path[1];
        reportError(typeof index === "number" ? `Check your answer to question ${index + 1}. ${issue.message}` : issue.message);
        return;
      }
      setAnswers(result.data.answers);
      goTo(2);
      return;
    }

    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, answers, teamRole }),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || result.ok !== true) {
        reportError(result.error ?? "We couldn’t save your application. Please try again.");
        return;
      }
      goTo(3);
    } catch {
      reportError("We couldn’t reach the site. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (step === 3) return <section className={styles.panel}>
    <Check className={styles.confirmationIcon} size={30} aria-hidden="true" />
    <h2 ref={heading} tabIndex={-1}>Application submitted</h2>
    <p>Thanks for applying to ECES. Keep an eye on your institute email for recruitment updates.</p>
    <a className={styles.returnLink} href="/">Back to home</a>
  </section>;

  return <div className={styles.application}>
    <ol className={styles.steps} aria-label="Application progress">
      {steps.map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined} data-complete={step > index}>
        <span>{index + 1}</span> {label}
      </li>)}
    </ol>
    <form className={styles.panel} onSubmit={submit} noValidate>
      <h2 ref={heading} tabIndex={-1}>{steps[step]}</h2>
      {error && <p ref={errorBox} tabIndex={-1} className={styles.error} role="alert">{error}</p>}
      {step === 0 && <div className={styles.fields}>
        <label className={styles.field}>
          Full name
          <input autoComplete="name" required maxLength={100} value={details.name}
            onChange={(event) => setDetails({ ...details, name: event.target.value })} />
        </label>
        <div className={styles.field}>
          <label htmlFor="recruitment-email">Institute email</label>
          <input id="recruitment-email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
            required maxLength={254} value={details.email} placeholder="you@student.nitw.ac.in"
            aria-invalid={emailError ? true : undefined} aria-describedby="recruitment-email-help"
            onBlur={() => setEmailTouched(Boolean(details.email.trim()))}
            onChange={(event) => setDetails({ ...details, email: event.target.value })} />
          <small id="recruitment-email-help" aria-live="polite" className={emailError ? styles.inlineError : undefined}>
            {emailError ?? "We’ll fill in your roll number from this address."}
          </small>
        </div>
        <label className={styles.field}>
          Roll number
          <input readOnly value={rollNumber} placeholder="Filled from your email" />
        </label>
        <label className={styles.field}>
          Section
          <select required value={details.section} onChange={(event) => setDetails({ ...details, section: event.target.value })}>
            <option value="" disabled>Choose your section</option>
            {recruitmentSections.map((section) => <option key={section}>{section}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          Mobile number
          <input type="tel" autoComplete="tel" required maxLength={32} value={details.phone}
            onChange={(event) => setDetails({ ...details, phone: event.target.value })} />
        </label>
        <fieldset className={styles.choices}>
          <legend>Preferred roles</legend>
          <p>Select one or more.</p>
          {recruitmentRoles.map((role) => <label key={role}>
            <input type="checkbox" checked={details.preferredRoles.includes(role)} onChange={(event) => setDetails({
              ...details,
              preferredRoles: event.target.checked ? [...details.preferredRoles, role] : details.preferredRoles.filter((item) => item !== role),
            })} />
            {role}
          </label>)}
        </fieldset>
      </div>}
      {step === 1 && <div className={styles.questions}>
        {recruitmentQuestions.map((question, index) => {
          const id = `recruitment-answer-${index + 1}`;
          const answer = <textarea id={id} required rows={5} maxLength={recruitmentAnswerLimit} value={answers[index]}
            aria-describedby={index === 1 ? "recruitment-project-help" : undefined}
            onChange={(event) => setAnswers(answers.map((value, position) => position === index ? event.target.value : value))} />;
          return index === teamQuestionIndex
            ? <fieldset className={styles.choices} key={question}>
              <legend>{index + 1}. {question}</legend>
              {recruitmentTeamRoles.map((role) => <label key={role}>
                <input name="team-role" type="radio" required checked={teamRole === role} onChange={() => setTeamRole(role)} />
                {role}
              </label>)}
              <div className={styles.field}><label htmlFor={id}>Why?</label>{answer}</div>
            </fieldset>
            : <div className={styles.field} key={question}>
              <label htmlFor={id}>{index + 1}. {question}</label>
              {index === 1 && <small id="recruitment-project-help">Coursework projects count. If you haven’t worked on a project or experiment yet, you can say so.</small>}
              {answer}
            </div>;
        })}
      </div>}
      {step === 2 && <div className={styles.review}>
        <section>
          <div className={styles.reviewHeading}>
            <h3>Your details</h3>
            <button type="button" className={styles.textButton} disabled={busy} onClick={() => goTo(0)}>Edit details</button>
          </div>
          <dl className={styles.summary}>
            {[
              ["Full name", details.name], ["Institute email", details.email], ["Roll number", rollNumber],
              ["Section", details.section], ["Mobile number", details.phone], ["Preferred roles", details.preferredRoles.join(", ")],
            ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
        <section>
          <div className={styles.reviewHeading}>
            <h3>Your responses</h3>
            <button type="button" className={styles.textButton} disabled={busy} onClick={() => goTo(1)}>Edit responses</button>
          </div>
          <ol className={styles.reviewAnswers}>
            {recruitmentQuestions.map((question, index) => <li key={question}>
              <h4>{question}</h4>
              {index === teamQuestionIndex && <p>{teamRole}</p>}
              <p>{answers[index]}</p>
            </li>)}
          </ol>
        </section>
        <p className={styles.privacy}>ECES organizers will use your details to review your application and contact you about recruitment.</p>
      </div>}
      <div className={styles.actions}>
        {step > 0 && <button type="button" className={styles.secondary} disabled={busy} onClick={() => goTo(step - 1)}>Back</button>}
        <button type="submit" className={styles.primary} disabled={busy}>
          {step < 2 ? "Continue" : busy ? "Submitting…" : "Submit application"}<ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </form>
  </div>;
}
