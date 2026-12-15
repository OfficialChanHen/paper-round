import { FoldedPaper } from "@/components/FoldedPaper";

export function PaperArt({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative shrink-0 ${className}`}>
      <div className="halftone-sun absolute -inset-[12%]" />
      <div className="absolute inset-0 [&>svg]:size-full">
        <FoldedPaper />
      </div>
    </div>
  );
}
