/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlayerSwitcher } from "./components/PlayerSwitcher";
import {
  ANIMAL_PRESETS,
  loadActivePlayerId,
  loadPlayers,
  makePresetPlayer,
  saveActivePlayerId,
  savePlayers,
  unusedPresets,
} from "./players";

class MemoryStorage {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  key(): string | null {
    return null;
  }

  get length(): number {
    return this.map.size;
  }
}

beforeEach(() => {
  vi.stubGlobal("localStorage", new MemoryStorage());
});

afterEach(() => {
  cleanup();
});

describe("animal player presets", () => {
  it("offers only generic animal friends", () => {
    expect(ANIMAL_PRESETS.map((preset) => preset.name)).toEqual(["Fox", "Owl", "Otter", "Dino", "Gator", "Turtle"]);
    expect(ANIMAL_PRESETS.every((preset) => preset.emoji.length > 0)).toBe(true);
  });

  it("saves players and the active friend on this computer", () => {
    const fox = makePresetPlayer(ANIMAL_PRESETS[0]!);
    const owl = makePresetPlayer(ANIMAL_PRESETS[1]!);
    savePlayers([fox, owl]);
    saveActivePlayerId(owl.id);
    expect(loadPlayers().map((player) => player.nickname)).toEqual(["Fox", "Owl"]);
    expect(loadActivePlayerId()).toBe(owl.id);
  });

  it("hides an animal that is already playing on this computer", () => {
    const fox = makePresetPlayer(ANIMAL_PRESETS[0]!);
    expect(unusedPresets([fox]).map((preset) => preset.name)).toEqual(["Owl", "Otter", "Dino", "Gator", "Turtle"]);
  });
});

describe("player switcher", () => {
  it("lets a kid add and switch animal friends", () => {
    const onAdd = vi.fn();
    const onSelect = vi.fn();
    const fox = { id: "fox-1", nickname: "Fox", emoji: "🦊" };
    const { rerender } = render(<PlayerSwitcher players={[]} activeId={null} onSelect={onSelect} onAdd={onAdd} />);

    fireEvent.click(screen.getByRole("button", { name: "Play as Fox" }));
    expect(onAdd).toHaveBeenCalledWith("fox");

    rerender(<PlayerSwitcher players={[fox]} activeId="fox-1" onSelect={onSelect} onAdd={onAdd} />);
    expect(screen.getByRole("button", { name: /Fox/ }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Add Owl" }));
    expect(onAdd).toHaveBeenCalledWith("owl");
  });
});
