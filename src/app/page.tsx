import { GameCard } from "@/components/GameCard";
import { TodayDate } from "@/components/TodayDate";
import { categories, games } from "@/data/games";

export default function Home() {
  return (
    <>
      <section aria-labelledby="todays-round" className="pt-10 pb-8 sm:pt-16 sm:pb-12">
        <p className="text-lg font-bold text-cobalt">
          <TodayDate />
        </p>
        <h1
          id="todays-round"
          className="font-display text-[clamp(4.5rem,21vw,10rem)] font-black leading-[0.85] tracking-tight"
        >
          Today&rsquo;s round
        </h1>
        <p className="mt-6 max-w-[45ch] text-lg text-ink-soft sm:mt-10">
          {games.length} daily games, each played on its own site.
        </p>
      </section>

      {categories.map((category) => {
        const inCategory = games.filter((game) => game.category === category.id);
        return (
          <section key={category.id} aria-labelledby={`cat-${category.id}`} className="mt-12">
            <h2
              id={`cat-${category.id}`}
              className="mb-4 flex items-baseline gap-3 font-display text-4xl font-extrabold"
            >
              {category.label}
              <span className="font-sans text-base font-normal text-ink-soft">
                {inCategory.length} games
              </span>
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {inCategory.map((game) => (
                <li key={game.slug} className="flex">
                  <GameCard game={game} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
