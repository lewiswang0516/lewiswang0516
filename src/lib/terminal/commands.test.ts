import { describe, expect, it } from "vitest";
import { COMMANDS, findCommand, isSlashInput, matchCommands } from "./commands";

describe("findCommand", () => {
  it("resolves names and aliases with or without the slash", () => {
    expect(findCommand("/year-of-experience")?.name).toBe("year-of-experience");
    expect(findCommand("/experience")?.name).toBe("year-of-experience");
    expect(findCommand("/CV")?.name).toBe("resume");
    expect(findCommand("projects")?.name).toBe("projects");
    expect(findCommand("/sudo hire")?.name).toBe("hire");
  });

  it("returns null for unknown or empty input", () => {
    expect(findCommand("/nope")).toBeNull();
    expect(findCommand("/")).toBeNull();
  });
});

describe("matchCommands", () => {
  it("lists every command for a bare slash", () => {
    expect(matchCommands("/")).toHaveLength(COMMANDS.length);
  });

  it("puts name prefix matches before alias matches", () => {
    const names = matchCommands("/re").map((c) => c.name);
    expect(names[0]).toBe("resume");
    expect(names).toContain("contact");
  });

  it("ignores input that is not a slash command", () => {
    expect(matchCommands("projects")).toEqual([]);
  });
});

describe("isSlashInput", () => {
  it("detects a leading slash after whitespace", () => {
    expect(isSlashInput("  /help")).toBe(true);
    expect(isSlashInput("what is /help")).toBe(false);
  });
});

describe("COMMANDS", () => {
  it("has unique names and aliases", () => {
    const keys = COMMANDS.flatMap((c) => [c.name, ...c.aliases]);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
