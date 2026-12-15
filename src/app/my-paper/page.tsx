import type { Metadata } from "next";
import { MyPaper } from "@/components/MyPaper";
import { PageHeading } from "@/components/PageHeading";

export const metadata: Metadata = {
  title: "My paper",
  description: "Your daily game scores, printed as the morning's front page.",
};

export default function MyPaperPage() {
  return (
    <div className="pb-16">
      <PageHeading>My paper</PageHeading>
      <MyPaper />
    </div>
  );
}
