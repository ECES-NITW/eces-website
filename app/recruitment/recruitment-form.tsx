"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  recruitmentAnswerLimit, recruitmentAnswerSchema, recruitmentDetailsSchema,
  recruitmentQuestions, recruitmentRoles, recruitmentSections,
  recruitmentTeamRoles, recruitmentTeamRoleSchema, sectionFromRecruitmentRoll, teamQuestionIndex,
  type RecruitmentApplicant,
} from "@/lib/recruitment-format";
import { GoogleSignInButton } from "./google-sign-in";
import styles from "./recruitment.module.css";

const steps = ["Your details", "Your responses", "Review and submit"];

export function RecruitmentForm({ clientId, hostedDomain, initialApplicant }: {
  clientId: string;
  hostedDomain: string;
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

  const onVerified = useCallback((verifiedApplicant: RecruitmentApplicant) => {
    moved.current = true;
    setApplicant(verifiedApplicant);
    setSignInAgain("");
  }, []);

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
    {signInAgain && <p>Your answers will be here when you return.</p>}
    <GoogleSignInButton clientId={clientId} hostedDomain={hostedDomain} rollNumber={applicant?.rollNumber} onVerified={onVerified} />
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
