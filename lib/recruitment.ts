import { count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { recruitmentApplications, recruitmentSettings } from "@/db/schema";
import { recruitmentCohort } from "@/lib/recruitment-format";

export async function getRecruitmentSettings() {
  const [settings] = await getDb()
    .select({ acceptingApplications: recruitmentSettings.acceptingApplications, deadline: recruitmentSettings.deadline })
    .from(recruitmentSettings)
    .where(eq(recruitmentSettings.cohort, recruitmentCohort));
  return settings ?? { acceptingApplications: false, deadline: null };
}

export async function countRecruitmentApplications() {
  const [result] = await getDb().select({ applications: count() }).from(recruitmentApplications);
  return result.applications;
}
