export function PageHeading({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="pt-10 font-display text-[clamp(3rem,12vw,6rem)] font-black leading-[0.9] sm:pt-16">
      {children}
    </h1>
  );
}
