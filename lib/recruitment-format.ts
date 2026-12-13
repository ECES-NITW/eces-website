import { z } from "zod";

export const recruitmentCohort = 2026;
export const recruitmentSections = ["A", "B", "VLSI"] as const;
export const recruitmentRoles = ["Software", "Hardware", "PR and Outreach", "Event Conduction", "Design"] as const;
export const recruitmentTeamRoles = [
  "Action and Execution Roles (Leadership)",
  "Thinking and Problem-Solving Roles (Planner)",
  "People and Co-ordination Roles (Doer)",
] as const;
export const recruitmentQuestions = [
  "Imagine yourself as an electrical element, what would you be and why?",
  "What are some related projects or experiments you’ve worked on before and explain their working (within/outside your program coursework).",
  "If made to work in a team for an event/project, what type of role are you most likely to take up on and why?",
  "If you were selected for an interview, what is the one specific trait or unique skill set you possess that would make you an indispensable volunteer for our club?",
  "What could ECES do better, and what new events, programmes or workshops would you propose to bring something fresh to the society?",
  "If all your achievements, grades, positions and certificates disappeared tomorrow, what would still make you believe you're worth listening to, and how would you convince us that you're someone ECES shouldn't overlook?",
  "If you could erase or change one existing practice in college societies or the broader club culture at NITW and replace it with something entirely new, what would you change, why do you think it is necessary, and how would you bring that change into ECES?",
] as const;
export const teamQuestionIndex = 2;
export const recruitmentAnswerLimit = 4000;
export const recruitmentStudentDomain = "student.nitw.ac.in";

export const recruitmentSignInErrors = {
  cancelled: "Google sign-in was cancelled. Try again when you’re ready.",
  expired: "This sign-in has expired. Please start it again.",
  account: "Choose your NITW student Google account and try again.",
  ineligible: "Recruitment is only open to first-year ECE students with an eligible institute email.",
  differentAccount: "Sign in with the same institute account to keep your answers.",
  unavailable: "We couldn’t complete Google sign-in. Please try again.",
};

export type RecruitmentSignInError = keyof typeof recruitmentSignInErrors;

export type RecruitmentApplicant = {
  email: string;
  rollNumber: string;
  alreadySubmitted: boolean;
  inferredSection?: typeof recruitmentSections[number];
};

export function rollFromInstituteEmail(value: string) {
  return /^[a-z]*(\d{2}[a-z]{3}\d[a-z]\d{2})@student\.nitw\.ac\.in$/i
    .exec(value.trim())?.[1].toUpperCase() ?? "";
}

export function sectionFromRecruitmentRoll(rollNumber: string) {
  switch (rollNumber.slice(5, 7)) {
    case "0A": return "A";
    case "0B": return "B";
    case "1A": return "VLSI";
    default: return undefined;
  }
}

export function recruitmentEmailError(value: string) {
  const rollNumber = rollFromInstituteEmail(value);
  if (!rollNumber || value.trim().length > 254) {
    return "Enter a valid NIT Warangal institute email ending in @student.nitw.ac.in.";
  }
  if (!rollNumber.startsWith(`${String(recruitmentCohort).slice(-2)}EC`)) {
    return "Recruitment is only open to first-year ECE students.";
  }
  if (!/^\d{2}ECB[01]/.test(rollNumber)) {
    return "Enter an institute email with a valid ECE roll number.";
  }
}

export const recruitmentDetailsSchema = z.object({
  name: z.string().max(100, "Enter a name of 100 characters or fewer.")
    .regex(/^[\p{L} ]*$/u, "Use letters and spaces only for your full name.")
    .transform((name) => name.trim()).pipe(z.string().min(2, "Enter your full name.")),
  section: z.enum(recruitmentSections).or(z.literal("")).optional(),
  phone: z.string().trim().regex(/^\d{10}$/, "Enter a mobile number with exactly 10 digits."),
  preferredRoles: z.array(z.enum(recruitmentRoles)).min(1, "Choose at least one preferred role.")
    .max(recruitmentRoles.length).transform((roles) => recruitmentRoles.filter((role) => roles.includes(role))),
});

export const recruitmentAnswerSchema = z.string().trim().min(1, "Enter your answer.").max(recruitmentAnswerLimit);
export const recruitmentTeamRoleSchema = z.enum(recruitmentTeamRoles, { message: "Choose the role you would take in a team." });

const recruitmentResponsesSchema = z.object({
  answers: z.array(recruitmentAnswerSchema).length(recruitmentQuestions.length),
  teamRole: recruitmentTeamRoleSchema,
});

export const recruitmentApplicationSchema = recruitmentDetailsSchema.merge(recruitmentResponsesSchema)
  .extend({ rollNumber: z.string() });

const istOffsetSeconds = (5 * 60 + 30) * 60;

export function deadlineInputValue(deadline: number | null) {
  return deadline === null ? "" : new Date((deadline + istOffsetSeconds) * 1000).toISOString().slice(0, 16);
}

export function parseRecruitmentDeadline(value: string) {
  if (value === "") return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return undefined;
  const deadline = Date.parse(`${value}:00+05:30`) / 1000;
  if (!Number.isFinite(deadline) || deadlineInputValue(deadline) !== value) return undefined;
  return deadline;
}

const istFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export function formatRecruitmentTime(date: Date) {
  return `${istFormatter.format(date)} IST`;
}

export function isRecruitmentOpen(settings: { acceptingApplications: boolean; deadline: number | null }) {
  return settings.acceptingApplications && (settings.deadline === null || settings.deadline * 1000 > Date.now());
}
