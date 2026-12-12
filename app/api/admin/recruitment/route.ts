import { desc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { recruitmentApplications, recruitmentSettings } from "@/db/schema";
import { hasOrganizerAccess, isOrganizerOrigin, organizerAccessDenied } from "@/lib/organizer-access";
import {
  formatRecruitmentTime, parseRecruitmentDeadline, recruitmentCohort, recruitmentQuestions, teamQuestionIndex,
} from "@/lib/recruitment-format";

const settingsInput = z.object({ acceptingApplications: z.boolean(), deadline: z.string() });

export async function POST(request: Request) {
  if (!isOrganizerOrigin(request) || !(await hasOrganizerAccess(request.headers))) return organizerAccessDenied();
  const parsed = settingsInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Enter valid recruitment settings." }, { status: 400 });
  }
  const { acceptingApplications } = parsed.data;
  const deadline = parseRecruitmentDeadline(parsed.data.deadline);
  if (deadline === undefined) {
    return Response.json({ error: "Enter a valid deadline in IST." }, { status: 400 });
  }
  if (acceptingApplications && deadline !== null && deadline * 1000 <= Date.now()) {
    return Response.json({ error: "Choose a future deadline or leave it blank to open applications." }, { status: 400 });
  }

  try {
    const settings = { acceptingApplications, deadline };
    await getDb().insert(recruitmentSettings).values({ cohort: recruitmentCohort, ...settings })
      .onConflictDoUpdate({ target: recruitmentSettings.cohort, set: settings });
    return Response.json({ settings }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Recruitment settings update failed", error);
    return Response.json({ error: "Couldn’t save recruitment settings. Please try again." }, { status: 503 });
  }
}

function csvCell(value: string, protectFormula = true) {
  if (protectFormula && /^(?:[\t\r\n]|[\s\u200b-\u200d\ufeff]*[=+@-])/u.test(value)) value = `'${value}`;
  return `"${value.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  if (!(await hasOrganizerAccess(request.headers))) return organizerAccessDenied();
  try {
    const rows = await getDb().select().from(recruitmentApplications)
      .orderBy(desc(recruitmentApplications.createdAt), recruitmentApplications.rollNumber);
    const header = [
      "Name", "Roll number", "Section", "Mobile number", "Institute email", "Preferred roles",
      ...recruitmentQuestions.flatMap((question, index) => index === teamQuestionIndex
        ? [`Q${index + 1} team role`, `Q${index + 1} explanation — ${question}`]
        : [`Q${index + 1} — ${question}`]),
      "Submitted at (IST)",
    ];
    const records = rows.map((row) => [
      csvCell(row.name), csvCell(row.rollNumber), csvCell(row.section),
      // Phones are validated as digits and phone punctuation. Keep country codes intact on text import.
      csvCell(row.phone, false), csvCell(row.email), csvCell(row.preferredRoles.join(", ")),
      ...row.answers.flatMap((answer, index) => index === teamQuestionIndex
        ? [csvCell(row.teamRole), csvCell(answer)]
        : [csvCell(answer)]),
      csvCell(formatRecruitmentTime(row.createdAt)),
    ].join(","));
    return new Response("\uFEFF" + [header.map((cell) => csvCell(cell)).join(","), ...records].join("\r\n") + "\r\n", {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="eces-recruitment-${recruitmentCohort}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Recruitment export failed", error);
    return Response.json({ error: "Couldn’t export applications." }, { status: 503 });
  }
}
