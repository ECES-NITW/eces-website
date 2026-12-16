import { Download } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasOrganizerAccess } from "@/lib/organizer-access";
import { countRecruitmentApplications, getRecruitmentSettings } from "@/lib/recruitment";
import { RecruitmentSettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AdminRecruitmentPage() {
  if (!(await hasOrganizerAccess(await headers()))) redirect("/organizer");
  const data = await Promise.all([getRecruitmentSettings(), countRecruitmentApplications()]).catch((error) => {
    console.error("Organizer recruitment failed to load", error);
    return null;
  });
  if (!data) return <p className="form-error" role="alert">Couldn’t load recruitment. Check that the database migrations have been applied.</p>;
  const [settings, count] = data;

  return <section className="admin-section">
    <div className="admin-toolbar">
      <p>{count} {count === 1 ? "application" : "applications"}</p>
      <a className="admin-button" href="/api/admin/recruitment" download><Download size={15} aria-hidden="true" /> Download CSV</a>
    </div>
    <RecruitmentSettingsForm initialSettings={settings} />
  </section>;
}
