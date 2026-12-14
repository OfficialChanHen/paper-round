import { GameBoard } from "@/components/GameBoard";
import { HeroArt } from "@/components/HeroArt";
import { TodayDate } from "@/components/TodayDate";

export default function Home() {
  return (
    <>
      <section aria-labelledby="todays-round" className="pt-10 pb-8 sm:pt-16">
        <p className="text-lg font-bold text-cobalt">
          <TodayDate />
        </p>
        <div className="relative text-[clamp(4.5rem,21vw,10rem)]">
          <h1
            id="todays-round"
            className="relative z-10 font-display font-black leading-[0.85] tracking-tight"
          >
            Today&rsquo;s
            <br />
            round
          </h1>
          <HeroArt className="absolute right-0 bottom-0 size-[1.45em] lg:right-auto lg:left-[3.1em] lg:-bottom-[0.15em] lg:size-[1.95em]" />
        </div>
      </section>
      <GameBoard />
    </>
  );
}
