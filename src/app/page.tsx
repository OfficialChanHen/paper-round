import { GameBoard } from "@/components/GameBoard";
import { TodayDate } from "@/components/TodayDate";

export default function Home() {
  return (
    <>
      <section aria-labelledby="todays-round" className="pt-10 pb-8 sm:pt-16">
        <p className="text-lg font-bold text-cobalt">
          <TodayDate />
        </p>
        <h1
          id="todays-round"
          className="font-display text-[clamp(4.5rem,21vw,10rem)] font-black leading-[0.85] tracking-tight"
        >
          Today&rsquo;s round
        </h1>
      </section>
      <GameBoard />
    </>
  );
}
