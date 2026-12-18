import { AppBarToggle } from "@/components/AppBarToggle";
import { InstallSteps } from "@/components/InstallSteps";

export function HomeScreenHelp() {
  return (
    <section aria-labelledby="home-screen">
      <h2 id="home-screen">Home screen</h2>
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="mb-3 font-bold">iPhone and iPad</h3>
          <InstallSteps platform="ios" />
        </div>
        <div>
          <h3 className="mb-3 font-bold">Android</h3>
          <InstallSteps platform="android" />
        </div>
      </div>
      <AppBarToggle />
    </section>
  );
}
