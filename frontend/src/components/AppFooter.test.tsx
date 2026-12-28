import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { t } from "@/lib/i18n";

import { AppFooter, AUTHOR_LINKS } from "./AppFooter";

describe("AppFooter", () => {
  it("links to the author's profiles in a new tab", () => {
    render(<AppFooter dict={t("en")} />);
    expect(screen.getByRole("navigation", { name: "Author links" })).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual(Object.values(AUTHOR_LINKS));
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});
