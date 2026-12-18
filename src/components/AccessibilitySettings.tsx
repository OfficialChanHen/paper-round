"use client";

import { Switch } from "@/components/Switch";
import { setAccess, useAccess } from "@/lib/access";

export function AccessibilitySettings() {
  const access = useAccess();
  return (
    <section aria-labelledby="accessibility">
      <h2 id="accessibility">Accessibility</h2>
      <div className="grid gap-3">
        <Switch
          label="Reduce motion"
          detail="Turns off animation, whatever your device is set to."
          checked={access?.reduceMotion ?? null}
          onChange={(reduceMotion) => setAccess({ reduceMotion })}
        />
        <Switch
          label="Larger text"
          detail="Makes all text about a fifth bigger."
          checked={access?.largeText ?? null}
          onChange={(largeText) => setAccess({ largeText })}
        />
        <Switch
          label="Higher contrast"
          detail="Darkens secondary text, rules and borders."
          checked={access?.moreContrast ?? null}
          onChange={(moreContrast) => setAccess({ moreContrast })}
        />
      </div>
    </section>
  );
}
