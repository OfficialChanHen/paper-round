import type { Metadata } from "next";
import { AccessibilitySettings } from "@/components/AccessibilitySettings";
import { AppearancePicker } from "@/components/AppearancePicker";
import { ClearScores } from "@/components/ClearScores";
import { HiddenGames } from "@/components/HiddenGames";
import { HomeScreenHelp } from "@/components/HomeScreenHelp";
import { LayoutPicker } from "@/components/LayoutPicker";
import { PageHeading } from "@/components/PageHeading";

export const metadata: Metadata = {
  title: "Settings",
  description: "Choose how Paper Round looks and which games are on your round.",
};

export default function SettingsPage() {
  return (
    <div className="prose-page">
      <PageHeading>Settings</PageHeading>
      <AppearancePicker />
      <LayoutPicker />
      <AccessibilitySettings />
      <HiddenGames />
      <HomeScreenHelp />
      <ClearScores />
    </div>
  );
}
