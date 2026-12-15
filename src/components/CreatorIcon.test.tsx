import { renderToStaticMarkup } from "react-dom/server";
import { BsGithub, BsLinkedin } from "react-icons/bs";
import { describe, expect, it } from "vitest";
import { CreatorIcon } from "@/components/CreatorIcon";
import { creator } from "@/data/creator";

const draw = (label: string) => renderToStaticMarkup(<CreatorIcon label={label} />);
const shape = (svg: string) => svg.match(/ d="([^"]+)"/)?.[1];

describe("CreatorIcon", () => {
  it.each([["LinkedIn", <BsLinkedin key="l" />], ["GitHub", <BsGithub key="g" />]])("uses the official %s logo", (label, logo) => {
    expect(shape(draw(label))).toBe(shape(renderToStaticMarkup(logo)));
  });

  it.each(creator.links)("draws something for $label and hides it from screen readers", ({ label }) => {
    expect(shape(draw(label))).toBeTruthy();
    expect(draw(label)).toContain('aria-hidden="true"');
  });
});
