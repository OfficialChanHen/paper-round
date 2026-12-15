import { isRecord, type Filed } from "@/lib/archive";
import { pageNames, pageOf } from "@/lib/headlines";

export function StoryTag({ result, results }: { result: Filed; results: Filed[] }) {
  const page = pageOf(result);
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
      <span className={page === "front" ? "bg-cobalt px-2 py-0.5 text-white" : page === "correction" ? "text-caution" : "text-ink-soft"}>
        {pageNames[page]}
      </span>
      {isRecord(results, result) && <span className="bg-sunrise px-2 py-0.5 text-on-sunrise">Personal best</span>}
    </p>
  );
}
