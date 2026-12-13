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

export async function hasRecruitmentApplication(rollNumber: string) {
  const application = await getDb().select({ rollNumber: recruitmentApplications.rollNumber })
    .from(recruitmentApplications).where(eq(recruitmentApplications.rollNumber, rollNumber)).get();
  return Boolean(application);
}

export async function readRecruitmentBody(request: Request, maxBytes: number, label: string): Promise<unknown> {
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let body = "";
  try {
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > maxBytes) {
          await reader.cancel();
          return Response.json({ error: `The ${label} is too large.` }, { status: 413 });
        }
        body += decoder.decode(value, { stream: true });
      }
    }
    return JSON.parse(body + decoder.decode());
  } catch {
    return Response.json({ error: `Couldn’t read this ${label}.` }, { status: 400 });
  } finally {
    reader?.releaseLock();
  }
}
