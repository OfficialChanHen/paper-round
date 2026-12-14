import type { Metadata } from "next";
import { AppearancePicker } from "@/components/AppearancePicker";
import { PageHeading } from "@/components/PageHeading";

export const metadata: Metadata = {
  title: "Settings",
  description: "Choose how Paper Round looks.",
};

export default function SettingsPage() {
  return (
    <div className="prose-page">
      <PageHeading>Settings</PageHeading>
      <AppearancePicker />
    </div>
  );
}
