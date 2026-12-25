/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemePicker } from "./components/ThemePicker";
import { applyTheme } from "./themes";

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-theme");
  document.getElementById("puzzle-themes")?.remove();
});

describe("theme picker", () => {
  it("shows a big choice for every theme and starts on Classic", () => {
    render(<ThemePicker themeId="classic" onTheme={() => undefined} />);

    for (const name of ["Classic", "Ocean", "Jungle", "Space", "Farm", "Candy", "Bayou Marsh", "Sunny Meadow", "Starry Night", "Forest Trail"]) {
      const button = screen.getByRole("button", { name });
      expect(button.querySelector(".theme-swatch")).toBeTruthy();
    }
    expect(screen.getByRole("button", { name: "Classic" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Ocean" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("asks for the theme a kid taps", () => {
    const onTheme = vi.fn();
    render(<ThemePicker themeId="classic" onTheme={onTheme} />);

    fireEvent.click(screen.getByRole("button", { name: "Farm" }));

    expect(onTheme).toHaveBeenCalledWith("farm");
    expect(screen.getByRole("button", { name: "Classic" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("marks the theme that was saved", () => {
    render(<ThemePicker themeId="space" onTheme={() => undefined} />);

    expect(screen.getByRole("button", { name: "Space" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Classic" }).getAttribute("aria-pressed")).toBe("false");
  });
});

describe("apply theme", () => {
  it("sets the theme on the page and the browser color", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#5cc8ff" />';

    applyTheme("jungle");

    expect(document.documentElement.dataset.theme).toBe("jungle");
    expect(document.getElementById("puzzle-themes")?.textContent).toContain('html[data-theme="jungle"]');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe("#1f7a3a");

    applyTheme("classic");

    expect(document.documentElement.dataset.theme).toBe("classic");
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe("#5cc8ff");
  });
});
