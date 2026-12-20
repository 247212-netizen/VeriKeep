import { requirePageUser } from "@/lib/permissions";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models";
import { serialize } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import { ProfileForm, PasswordForm } from "@/components/forms/SettingsForms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await requirePageUser();
  await connectDB();
  const user = serialize(await User.findById(session.id).lean());
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader eyebrow="Account" title="Settings" description="Manage your profile, reminders and password." />
      <ProfileForm user={user} />
      <PasswordForm />
    </div>
  );
}
