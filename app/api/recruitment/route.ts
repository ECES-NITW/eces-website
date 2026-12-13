import { env } from "cloudflare:workers";
import { getRecruitmentAuthConfig, getRecruitmentSession } from "@/lib/recruitment-auth";
import { getRecruitmentSettings, hasRecruitmentApplication, readRecruitmentBody } from "@/lib/recruitment";
import { isRecruitmentOpen, recruitmentApplicationSchema, recruitmentCohort, sectionFromRecruitmentRoll } from "@/lib/recruitment-format";

const maxBodyBytes = 180_000;
const closedMessage = "Applications are closed.";

export async function POST(request: Request) {
  const config = getRecruitmentAuthConfig();
  if (!config) return Response.json({ error: "Google sign-in is temporarily unavailable." }, { status: 503 });
  if (request.headers.get("origin") !== config.origin || new URL(request.url).origin !== config.origin) {
    return Response.json({ error: "Open the ECES recruitment page to apply." }, { status: 403 });
  }
  const session = await getRecruitmentSession(config, request.headers);
  if (!session) return Response.json({ error: "Sign in again to continue your application." }, { status: 401 });

  const body = await readRecruitmentBody(request, maxBodyBytes, "application");
  if (body instanceof Response) return body;
  const parsed = recruitmentApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { name, section: suppliedSection, phone, preferredRoles, teamRole, answers } = parsed.data;
  const { email, rollNumber } = session;
  if (parsed.data.rollNumber !== rollNumber) {
    return Response.json({ error: "Sign in with the same institute account to keep your answers." }, { status: 401 });
  }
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
    if (await hasRecruitmentApplication(rollNumber)) {
      return Response.json({ alreadySubmitted: true }, { status: 409 });
    }
  } catch (error) {
    console.error("Recruitment submission failed", error);
  }
  return Response.json({ error: "We couldn’t save your application. Please try again." }, { status: 503 });
}
