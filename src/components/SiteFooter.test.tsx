import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AboutPage from "@/app/about/page";
import { SiteFooter } from "@/components/SiteFooter";
import { creator } from "@/data/creator";

const pages = { footer: renderToStaticMarkup(<SiteFooter />), about: renderToStaticMarkup(<AboutPage />) };

describe.each(Object.entries(pages))("creator links in the %s", (_, html) => {
  it("shows the email address itself as the link text", () => {
    expect(html).toMatch(new RegExp(`<a[^>]*href="mailto:${creator.email}"[^>]*>${creator.email}</a>`));
  });

  it.each(creator.links)("gives $label an icon and a name that says it opens a new tab", ({ label, href }) => {
    const link = html.match(new RegExp(`<a[^>]*href="${href}"[^>]*aria-label="${label} \\(opens in new tab\\)".*?</a>`))?.[0] ?? "";
    expect(link).toContain('target="_blank"');
    expect(link).toContain('rel="noopener noreferrer"');
    expect(link).toMatch(/<svg[^>]*aria-hidden="true"/);
  });
});
