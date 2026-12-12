/* eslint-disable @next/next/no-html-link-for-pages -- Plain links are required by the current Vinext build. */
import type { Metadata } from "next";
import { getRecruitmentSettings } from "@/lib/recruitment";
import { formatRecruitmentTime, isRecruitmentOpen } from "@/lib/recruitment-format";
import { RecruitmentForm } from "./recruitment-form";
import styles from "./recruitment.module.css";

export const metadata: Metadata = {
  title: "Join ECES | ECE Society NIT Warangal",
  description: "Apply for first-year recruitment at the ECE Society, NIT Warangal.",
};

export const dynamic = "force-dynamic";

export default async function RecruitmentPage() {
  const settings = await getRecruitmentSettings().catch((error) => {
    console.error("Recruitment settings failed to load", error);
    return null;
  });
  const open = settings && isRecruitmentOpen(settings);

  return <main className={styles.page}>
    <header className={styles.intro}>
      <h1>Join ECES</h1>
      {open && <>
        <p>Hey freshers! Fill in your details and answer all seven questions using your institute email address. Write your responses in your own words and avoid using AI. Good luck!</p>
        {settings.deadline !== null && <p className={styles.deadline}>
          Apply by <time dateTime={new Date(settings.deadline * 1000).toISOString()}>{formatRecruitmentTime(new Date(settings.deadline * 1000))}</time>
        </p>}
      </>}
    </header>
    {open ? <RecruitmentForm /> : <section className={styles.panel}>
      <h2>{settings ? "Applications are closed" : "Applications are temporarily unavailable"}</h2>
      <p>{settings ? "Thanks for your interest in the ECE Society." : "Please refresh the page and try again in a moment."}</p>
      <a className={styles.returnLink} href="/">Back to home</a>
    </section>}
  </main>;
}
