/* eslint-disable @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getRecruitmentAuthConfig, getRecruitmentSession } from "@/lib/recruitment-auth";
import { getRecruitmentSettings, hasRecruitmentApplication } from "@/lib/recruitment";
import { isRecruitmentOpen, recruitmentSignInErrors, type RecruitmentSignInError } from "@/lib/recruitment-format";
import { RecruitmentForm } from "./recruitment-form";
import styles from "./recruitment.module.css";

export const metadata: Metadata = {
  title: "Join ECES | ECE Society NIT Warangal",
  description: "Apply for first-year recruitment at the ECE Society, NIT Warangal.",
};

const deadlineFormat = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short" });

export const dynamic = "force-dynamic";

export default async function RecruitmentPage({ searchParams }: { searchParams: Promise<{ signIn?: string | string[] }> }) {
  const settings = await getRecruitmentSettings().catch((error) => {
    console.error("Recruitment settings failed to load", error);
    return null;
  });
  const open = settings && isRecruitmentOpen(settings);
  const config = open ? getRecruitmentAuthConfig() : null;
  const applicant = config ? await getRecruitmentSession(config, await headers()) : null;
  const alreadySubmitted = applicant ? await hasRecruitmentApplication(applicant.rollNumber).catch((error) => {
    console.error("Recruitment application status failed to load", error);
    return null;
  }) : false;
  const { signIn } = await searchParams;
  const signInError = typeof signIn === "string" && Object.hasOwn(recruitmentSignInErrors, signIn)
    ? recruitmentSignInErrors[signIn as RecruitmentSignInError] : undefined;

  return <main className={styles.page}>
    <header className={styles.intro}>
      <h1>Join ECES</h1>
      {open && <>
        <p>Seven questions. Answer them in your own words, without using AI. We’d love to hear how you think!</p>
        {settings.deadline !== null && <p className={styles.deadline}>
          Apply by <time dateTime={new Date(settings.deadline * 1000).toISOString()}>{deadlineFormat.format(new Date(settings.deadline * 1000))}</time>
        </p>}
      </>}
    </header>
    {open && config && alreadySubmitted !== null ? <RecruitmentForm
      signInError={signInError}
      initialApplicant={applicant ? { ...applicant, alreadySubmitted } : null}
    /> : open ? <section className={styles.panel}>
      <h2>Applications are temporarily unavailable</h2>
      <p>Refresh the page and try again in a moment.</p>
      <a className={styles.returnLink} href="/">Back to home</a>
    </section> : <section className={styles.panel}>
      <h2>{settings ? "Applications are closed" : "Applications are temporarily unavailable"}</h2>
      <p>{settings ? "Thanks for your interest in the ECE Society." : "Please refresh the page and try again in a moment."}</p>
      <a className={styles.returnLink} href="/">Back to home</a>
    </section>}
  </main>;
}
