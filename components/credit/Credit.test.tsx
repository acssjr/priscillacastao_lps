import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Credit } from "./Credit";

function assertOrderAndAssets(root: HTMLElement) {
  expect(root.textContent).not.toMatch(/Product Designer/i);

  const lead = root.firstElementChild as HTMLElement;
  expect(lead.textContent).toBe("Site desenvolvido por");

  const signature = root.lastElementChild as HTMLElement;
  const children = [...signature.children] as HTMLElement[];
  expect(children).toHaveLength(5);

  const [logo, name, divider, role, badge] = children;
  expect(logo.tagName).toBe("IMG");
  expect(logo).toHaveAttribute("src", "/brand/credito/antonio-junior.svg");
  expect(logo).toHaveAttribute("alt", "");

  expect(name.tagName).toBe("STRONG");
  expect(name.textContent).toBe("Antônio Júnior");

  expect(divider).toHaveAttribute("aria-hidden", "true");

  expect(role.textContent).toBe("Design & Estratégia");

  expect(badge.tagName).toBe("IMG");
  expect(badge).toHaveAttribute("src", "/brand/credito/verified.svg");
  expect(badge).toHaveAttribute("alt", "Verificado");
}

describe("Credit", () => {
  it("renders the full official credit strip without a link by default", () => {
    const { container } = render(<Credit />);
    const root = container.querySelector("[data-credit]") as HTMLElement;
    expect(root).not.toBeNull();
    assertOrderAndAssets(root);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("wraps the signature in an external link when linked is true", () => {
    const { container } = render(<Credit linked tone="light" />);
    const root = container.querySelector("[data-credit]") as HTMLElement;
    expect(root).not.toBeNull();
    assertOrderAndAssets(root);

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    const link = links[0];
    expect(link).toHaveAttribute("href", "https://www.antoniojr.com.br");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
    expect(link.textContent).not.toContain("Site desenvolvido por");
    expect(link.textContent).toContain("Antônio Júnior");
    expect(link.textContent).toContain("Design & Estratégia");
    expect(link.querySelector('img[src="/brand/credito/antonio-junior.svg"]')).not.toBeNull();
    expect(link.querySelector('img[src="/brand/credito/verified.svg"]')).not.toBeNull();
  });
});
