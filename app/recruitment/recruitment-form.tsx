"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  recruitmentAnswerLimit, recruitmentAnswerSchema, recruitmentApplicationSchema, recruitmentDetailsSchema,
  recruitmentQuestions, recruitmentRoles, recruitmentSections,
  recruitmentTeamRoles, recruitmentTeamRoleSchema, sectionFromRecruitmentRoll, teamQuestionIndex,
  type RecruitmentApplicant,
} from "@/lib/recruitment-format";
import styles from "./recruitment.module.css";

const steps = ["Your details", "Your responses", "Review and submit"];
const reauthenticationDraftKey = "eces-recruitment-reauthentication";
const reauthenticationDraftLifetime = 30 * 60 * 1000;

export function RecruitmentForm({ signInError, initialApplicant }: {
  signInError?: string;
  initialApplicant: RecruitmentApplicant | null;
}) {
  const [applicant, setApplicant] = useState(initialApplicant);
  const [signInAgain, setSignInAgain] = useState("");
  const [step, setStep] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const [details, setDetails] = useState({ name: "", section: "", phone: "", preferredRoles: [] as string[] });
  const [answers, setAnswers] = useState<string[]>(() => recruitmentQuestions.map(() => ""));
  const [teamRole, setTeamRole] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorBox = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);

  const rollNumber = applicant?.rollNumber ?? "";
  const inferredSection = sectionFromRecruitmentRoll(rollNumber);
  const section = inferredSection ?? details.section;
  const nameError = nameTouched ? recruitmentDetailsSchema.shape.name.safeParse(details.name).error?.issues[0].message : undefined;
  const phoneError = phoneTouched ? recruitmentDetailsSchema.shape.phone.safeParse(details.phone).error?.issues[0].message : undefined;
  const isTeamQuestion = questionIndex === teamQuestionIndex;
  const lastQuestion = questionIndex === recruitmentQuestions.length - 1;

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, questionIndex, applicant, signInAgain]);

  useEffect(() => {
    if (!applicant) return;
    const frame = requestAnimationFrame(() => {
      try {
        const stored = sessionStorage.getItem(reauthenticationDraftKey);
        if (!stored) return;
        const { savedAt, application } = JSON.parse(stored);
        if (typeof savedAt !== "number" || Date.now() - savedAt > reauthenticationDraftLifetime) {
          sessionStorage.removeItem(reauthenticationDraftKey);
          return;
        }
        const draft = recruitmentApplicationSchema.safeParse(application);
        if (!draft.success || draft.data.rollNumber !== applicant.rollNumber) return;
        sessionStorage.removeItem(reauthenticationDraftKey);
        if (applicant.alreadySubmitted) return;
        const { name, section, phone, preferredRoles, answers, teamRole } = draft.data;
        setDetails({ name, section: section ?? "", phone, preferredRoles });
        setAnswers(answers);
        setTeamRole(teamRole);
        moved.current = true;
        setStep(2);
      } catch {
        // The browser can disable tab storage. The regular application form still works.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [applicant]);

  function goTo(next: number, question = questionIndex) {
    setError("");
    moved.current = true;
    setStep(next);
    setQuestionIndex(question);
  }

  function edit(next: number, question = 0) {
    setEditing(true);
    goTo(next, question);
  }

  function back() {
    if (step === 2) goTo(1, recruitmentQuestions.length - 1);
    else if (questionIndex > 0) goTo(1, questionIndex - 1);
    else goTo(0);
  }

  function reportError(message: string) {
    setError(message);
    requestAnimationFrame(() => errorBox.current?.focus());
  }

  function keepDraftForSignIn(event: FormEvent<HTMLFormElement>) {
    if (!signInAgain) return;
    try {
      sessionStorage.setItem(reauthenticationDraftKey, JSON.stringify({
        savedAt: Date.now(), application: { ...details, answers, teamRole, rollNumber },
      }));
    } catch {
      event.preventDefault();
      setSignInAgain("");
      reportError("This browser couldn’t keep your draft through sign-in. Copy your answers before reloading.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !applicant) return;
    if (step === 0) {
      const result = recruitmentDetailsSchema.safeParse(details);
      if (!result.success) {
        setNameTouched(true);
        setPhoneTouched(true);
        reportError(result.error.issues[0].message);
        return;
      }
      if (!section) {
        reportError("Choose your section.");
        return;
      }
      setDetails({ ...result.data, section: result.data.section ?? "" });
      setEditing(false);
      goTo(editing ? 2 : 1, 0);
      return;
    }
    if (step === 1) {
      if (isTeamQuestion && !recruitmentTeamRoleSchema.safeParse(teamRole).success) {
        reportError("Choose the role you would take in a team.");
        return;
      }
      const result = recruitmentAnswerSchema.safeParse(answers[questionIndex]);
      if (!result.success) {
        reportError(isTeamQuestion && !answers[questionIndex].trim() ? "Tell us why you chose that role." : result.error.issues[0].message);
        return;
      }
      setAnswers(answers.map((answer, index) => index === questionIndex ? result.data : answer));
      setEditing(false);
      if (editing || lastQuestion) goTo(2);
      else goTo(1, questionIndex + 1);
      return;
    }

    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, answers, teamRole, rollNumber }),
      });
      const result = await response.json() as { ok?: boolean; alreadySubmitted?: boolean; error?: string };
      if (response.status === 401) {
        moved.current = true;
        setSignInAgain(result.error ?? "Sign in again to continue your application.");
        return;
      }
      if (response.status === 409 && result.alreadySubmitted) {
        moved.current = true;
        setApplicant({ ...applicant, alreadySubmitted: true });
        return;
      }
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

  if (!applicant || signInAgain) return <section className={styles.panel}>
    <h2 ref={heading} tabIndex={-1}>{signInAgain ? "Sign in again" : "Verify your institute account"}</h2>
    <p>{signInAgain || "Use your NITW student Google account to start your application."}</p>
    {signInError && <p className={styles.signInError} role="alert">{signInError}</p>}
    <form className={styles.googleSignIn} action="/api/recruitment/sign-in" method="post" onSubmit={keepDraftForSignIn}>
      {signInAgain && <input type="hidden" name="rollNumber" value={rollNumber} />}
      <button className={styles.googleButton} type="submit">
        <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
          <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.91H24v7.4h11a9.4 9.4 0 0 1-4.08 6.17v5.14h6.62c3.88-3.57 6.07-8.83 6.07-14.8z" />
          <path fill="#34A853" d="M24 44c5.51 0 10.13-1.83 13.51-4.95l-6.62-5.14c-1.83 1.23-4.17 1.96-6.89 1.96-5.32 0-9.83-3.59-11.44-8.42H5.74v5.29A20 20 0 0 0 24 44z" />
          <path fill="#FBBC05" d="M12.56 27.45a12 12 0 0 1 0-6.9v-5.29H5.74a20 20 0 0 0 0 17.48l6.82-5.29z" />
          <path fill="#EA4335" d="M24 12.13c3 0 5.69 1.03 7.81 3.06l5.87-5.87A19.21 19.21 0 0 0 24 4 20 20 0 0 0 5.74 15.26l6.82 5.29c1.61-4.83 6.12-8.42 11.44-8.42z" />
        </svg>
        Sign in with Google
      </button>
    </form>
    <p className={styles.signInHelp}>If Google sign-in is blocked inside WhatsApp or another app, open this page in Safari or Chrome.</p>
  </section>;

  if (applicant.alreadySubmitted) return <section className={styles.panel}>
    <Check className={styles.confirmationIcon} size={30} aria-hidden="true" />
    <h2 ref={heading} tabIndex={-1}>Application already submitted</h2>
    <p>Keep an eye on your institute email for recruitment updates.</p>
    <a className={styles.returnLink} href="/">Back to home</a>
  </section>;

  if (step === 3) return <section className={styles.panel}>
    <Check className={styles.confirmationIcon} size={30} aria-hidden="true" />
    <h2 ref={heading} tabIndex={-1}>Application submitted</h2>
    <p>Thanks for applying to ECES. Keep an eye on your institute email for recruitment updates.</p>
    <a className={styles.returnLink} href="/">Back to home</a>
  </section>;

  return <div className={styles.application}>
    <ol className={styles.steps} aria-label="Application progress">
      {steps.map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined} data-complete={step > index}>
        <span>{step > index ? <Check size={14} aria-hidden="true" /> : index + 1}</span> {label}
      </li>)}
    </ol>
    <form className={styles.panel} onSubmit={submit} noValidate>
      {step === 1 && <div className={styles.questionProgress}>
        <span>Question {questionIndex + 1} of {recruitmentQuestions.length}</span>
        <progress aria-label="Question progress" value={questionIndex + 1} max={recruitmentQuestions.length} />
      </div>}
      <h2 id="recruitment-step-title" ref={heading} tabIndex={-1} className={step === 1 ? styles.questionTitle : undefined}>
        {step === 1 ? recruitmentQuestions[questionIndex] : steps[step]}
      </h2>
      {error && <p ref={errorBox} tabIndex={-1} className={styles.error} role="alert">{error}</p>}
      {step === 0 && <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="recruitment-email">Institute email</label>
          <input id="recruitment-email" type="email" readOnly value={applicant.email} />
        </div>
        <div className={styles.contactFields}>
          <div className={styles.field}>
            <label htmlFor="recruitment-roll">Roll number</label>
            <input id="recruitment-roll" readOnly value={rollNumber} />
          </div>
          <div className={styles.field}>
            <label htmlFor="recruitment-section">Section</label>
            {inferredSection ? <input id="recruitment-section" readOnly value={inferredSection} />
              : <select id="recruitment-section" required value={details.section} onChange={(event) => setDetails({ ...details, section: event.target.value })}>
                <option value="" disabled>Choose your section</option>
                {recruitmentSections.map((section) => <option key={section}>{section}</option>)}
              </select>}
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="recruitment-name">Full name</label>
          <input id="recruitment-name" autoComplete="name" required maxLength={100} value={details.name}
            aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? "recruitment-name-error" : undefined}
            onBlur={() => setNameTouched(Boolean(details.name))}
            onChange={(event) => setDetails({ ...details, name: event.target.value })} />
          {nameError && <small id="recruitment-name-error" className={styles.inlineError}>{nameError}</small>}
        </div>
        <div className={styles.field}>
          <label htmlFor="recruitment-phone">Mobile number</label>
          <input id="recruitment-phone" type="tel" autoComplete="tel" required maxLength={32} value={details.phone}
            aria-invalid={phoneError ? true : undefined} aria-describedby={phoneError ? "recruitment-phone-error" : undefined}
            onBlur={() => setPhoneTouched(Boolean(details.phone))}
            onChange={(event) => setDetails({ ...details, phone: event.target.value })} />
          {phoneError && <small id="recruitment-phone-error" className={styles.inlineError}>{phoneError}</small>}
        </div>
        <fieldset className={styles.choices}>
          <legend>Preferred domains</legend>
          <p>Select one or more.</p>
          <div className={styles.roleOptions}>{recruitmentRoles.map((role) => <label key={role}>
            <input type="checkbox" checked={details.preferredRoles.includes(role)} onChange={(event) => setDetails({
              ...details,
              preferredRoles: event.target.checked ? [...details.preferredRoles, role] : details.preferredRoles.filter((item) => item !== role),
            })} />
            {role}
          </label>)}</div>
        </fieldset>
      </div>}
      {step === 1 && <div className={styles.fields} key={questionIndex}>
        {isTeamQuestion && <fieldset className={styles.choices}>
          <legend>Choose one role</legend>
          <div className={styles.teamOptions}>{recruitmentTeamRoles.map((role) => <label key={role}>
            <input name="team-role" type="radio" required checked={teamRole === role} onChange={() => setTeamRole(role)} />
            {role}
          </label>)}</div>
        </fieldset>}
        <div className={styles.field}>
          <label htmlFor="recruitment-answer">{isTeamQuestion ? "Why did you choose this role?" : "Your answer"}</label>
          {questionIndex === 1 && <small id="recruitment-project-help">Coursework projects count. If you haven’t worked on a project or experiment yet, you can say so.</small>}
          <textarea id="recruitment-answer" required rows={6} maxLength={recruitmentAnswerLimit} value={answers[questionIndex]}
            aria-describedby={questionIndex === 1 ? "recruitment-project-help" : undefined}
            onChange={(event) => setAnswers(answers.map((value, position) => position === questionIndex ? event.target.value : value))} />
        </div>
      </div>}
      {step === 2 && <div className={styles.review}>
        <section>
          <div className={styles.reviewHeading}>
            <h3>Your details</h3>
            <button type="button" className={styles.textButton} disabled={busy} onClick={() => edit(0)}>Edit details</button>
          </div>
          <dl className={styles.summary}>
            {[
              ["Full name", details.name], ["Institute email", applicant.email], ["Roll number", rollNumber],
              ["Section", section], ["Mobile number", details.phone], ["Preferred domains", details.preferredRoles.join(", ")],
            ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
        <section>
          <div className={styles.reviewHeading}>
            <h3>Your responses</h3>
          </div>
          <ol className={styles.reviewAnswers}>
            {recruitmentQuestions.map((question, index) => <li key={question}>
              <h4>{question}</h4>
              {index === teamQuestionIndex && <p>{teamRole}</p>}
              <p>{answers[index]}</p>
              <button type="button" className={styles.textButton} disabled={busy} onClick={() => edit(1, index)}>Edit answer {index + 1}</button>
            </li>)}
          </ol>
        </section>
        <p className={styles.privacy}>ECES organizers will use your details to review your application and contact you about recruitment.</p>
      </div>}
      <div className={styles.actions}>
        {step > 0 && !editing && <button type="button" className={styles.secondary} disabled={busy} onClick={back}><ArrowLeft size={16} aria-hidden="true" />Back</button>}
        <button type="submit" className={styles.primary} disabled={busy}>
          {editing ? "Save changes" : step === 0 ? "Start questions" : step === 1
            ? (lastQuestion ? "Review application" : "Next question") : busy ? "Submitting…" : "Submit application"}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </form>
  </div>;
}
