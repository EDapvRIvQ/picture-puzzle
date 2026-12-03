import { describe, expect, it } from "vitest";
import { serviceWorkerSource, shellFiles, workerScriptUrl } from "./offline";

const publicFiles = import.meta.glob("../public/*", { eager: true, query: "?url", import: "default" });

describe("offline worker", () => {
  it("keeps the GitHub Pages folder in the worker address", () => {
    const page = "https://example.github.io/picture-puzzle/index.html";
    expect(workerScriptUrl("./", page)).toBe("https://example.github.io/picture-puzzle/sw.js");
    expect(workerScriptUrl("./", "https://example.github.io/picture-puzzle/")).toBe(
      "https://example.github.io/picture-puzzle/sw.js",
    );
    expect(workerScriptUrl("/picture-puzzle/", page)).toBe("https://example.github.io/picture-puzzle/sw.js");
  });

  it("caches this folder only, and handles fetch so the page can open offline", () => {
    const source = serviceWorkerSource([...shellFiles(), "./assets/app.js"]);
    expect(source).toContain('"./index.html"');
    expect(source).toContain('"./assets/app.js"');
    expect(source).toContain('self.addEventListener("fetch"');
    expect(source).not.toContain("/picture-puzzle/");
    expect(source).not.toContain("https://");
    expect(() => new Function(source)).not.toThrow();
  });

  it("refuses a root path that would miss the site folder", () => {
    expect(() => serviceWorkerSource(["/sw.js"])).toThrow(/site folder/);
    expect(() => serviceWorkerSource(["https://example.github.io/sw.js"])).toThrow(/site folder/);
  });

  it("has the manifest icons in public", () => {
    const names = Object.keys(publicFiles).map((path) => path.split("/").pop());
    for (const file of shellFiles()) {
      if (file === "./index.html") continue;
      expect(names, file).toContain(file.slice(2));
    }
  });
});
