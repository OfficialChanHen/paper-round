import { RolledPaper } from "@/components/RolledPaper";

export function PaperArt({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative shrink-0 ${className}`}>
      <div className="halftone-sun absolute inset-[4%]" />
      <div className="absolute inset-0 rotate-[100deg] [&>svg]:size-full">
        <RolledPaper />
      </div>
    </div>
  );
}
