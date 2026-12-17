import { describe, expect, it } from "vitest";
import { nextEdition, roundNews, weekRoute } from "./round-log";

const TODAY = "2026-12-15";

describe("weekRoute", () => {
  it("lists the seven days ending on the chosen day, oldest first", () => {
    const stops = weekRoute([], TODAY, TODAY);
    expect(stops.map((s) => s.day)).toEqual([
      "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", TODAY,
    ]);
  });

  it("marks delivered, rain, missed and the day still to deliver", () => {
    const stops = weekRoute(["2026-12-12", "2026-12-13"], TODAY, TODAY);
    expect(stops.map((s) => s.state)).toEqual(["missed", "missed", "missed", "delivered", "delivered", "rain", "waiting"]);
  });

  it("joins consecutive delivered stops and breaks the line elsewhere", () => {
    const stops = weekRoute(["2026-12-12", "2026-12-13", TODAY], TODAY, TODAY);
    expect(stops.map((s) => s.joined)).toEqual([false, false, false, false, true, true, true]);
  });

  it("ignores days after the edition being read", () => {
    const stops = weekRoute(["2026-12-14", TODAY], "2026-12-14", TODAY);
    expect(stops.at(-1)).toMatchObject({ day: "2026-12-14", state: "delivered" });
  });
});

describe("roundNews", () => {
  it("says whether today is delivered yet", () => {
    expect(roundNews(weekRoute([TODAY], TODAY, TODAY), TODAY, TODAY)).toBe("Delivered today.");
    expect(roundNews(weekRoute([], TODAY, TODAY), TODAY, TODAY)).toBe("Not delivered yet today.");
  });

  it("names a missed day that kept the streak", () => {
    const stops = weekRoute(["2026-12-12", "2026-12-13", TODAY], TODAY, TODAY);
    expect(roundNews(stops, TODAY, TODAY)).toBe("Delivered today. Monday missed, streak kept.");
  });

  it("leaves out today's status in a back issue", () => {
    const stops = weekRoute(["2026-12-12", "2026-12-14"], "2026-12-14", TODAY);
    expect(roundNews(stops, "2026-12-14", TODAY)).toBe("Sunday missed, streak kept.");
  });
});

describe("nextEdition", () => {
  it("counts hours and minutes to local midnight", () => {
    expect(nextEdition(new Date(2026, 11, 15, 12, 20))).toBe("11h 40m");
  });

  it("drops the hours in the last hour, and never says zero", () => {
    expect(nextEdition(new Date(2026, 11, 15, 23, 15))).toBe("45m");
    expect(nextEdition(new Date(2026, 11, 15, 23, 59, 40))).toBe("1m");
  });
});
