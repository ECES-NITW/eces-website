import { env } from "cloudflare:workers";
import { getRecruitmentSettings } from "@/lib/recruitment";
import { isRecruitmentOpen, recruitmentApplicationSchema, recruitmentCohort, rollFromInstituteEmail, sectionFromRecruitmentRoll } from "@/lib/recruitment-format";

const maxBodyBytes = 180_000;
const closedMessage = "Applications are closed.";

export async function POST(request: Request) {
  const body = await readApplication(request);
  if (body instanceof Response) return body;
  const parsed = recruitmentApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { email, name, section: suppliedSection, phone, preferredRoles, teamRole, answers } = parsed.data;
  const rollNumber = rollFromInstituteEmail(email);
  const section = sectionFromRecruitmentRoll(rollNumber) ?? suppliedSection;
  if (!section) return Response.json({ error: "Choose your section." }, { status: 400 });

  try {
    const db = env.DB;
    if (!db) throw new Error("D1 binding unavailable");
    // Check the deadline and write in one statement so a closing round cannot accept a late application.
    const { meta } = await db.prepare(
      `INSERT INTO recruitment_applications (roll_number, email, name, section, phone, preferred_roles, team_role, answers)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?
       FROM recruitment_settings
       WHERE cohort = ? AND accepting_applications = 1 AND (deadline IS NULL OR deadline > unixepoch())
       ON CONFLICT(roll_number) DO NOTHING`,
    ).bind(rollNumber, email, name, section, phone, JSON.stringify(preferredRoles), teamRole, JSON.stringify(answers), recruitmentCohort).run();
    if (meta.changes === 1) return Response.json({ ok: true }, { status: 201 });

    if (!isRecruitmentOpen(await getRecruitmentSettings())) {
      return Response.json({ error: closedMessage }, { status: 409 });
    }
    const existing = await db.prepare("SELECT 1 FROM recruitment_applications WHERE roll_number = ?")
      .bind(rollNumber).first();
    if (existing) {
      return Response.json({ error: "An application is already on file for this roll number." }, { status: 409 });
    }
  } catch (error) {
    console.error("Recruitment submission failed", error);
  }
  return Response.json({ error: "We couldn’t save your application. Please try again." }, { status: 503 });
}

async function readApplication(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = "";
  try {
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > maxBodyBytes) {
          await reader.cancel();
          return Response.json({ error: "The application is too large." }, { status: 413 });
        }
        text += decoder.decode(value, { stream: true });
      }
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return Response.json({ error: "Couldn’t read this application." }, { status: 400 });
  } finally {
    reader?.releaseLock();
  }
}
