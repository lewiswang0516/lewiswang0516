export type CommandName =
  | "help"
  | "whoami"
  | "year-of-experience"
  | "projects"
  | "work"
  | "stack"
  | "resume"
  | "contact"
  | "education"
  | "hire"
  | "portfolio"
  | "clear";

export interface Command {
  name: CommandName;
  aliases: string[];
  description: string;
  /** The tool call the agent "runs" before printing the output. */
  tool: { name: string; arg: string };
  /** Shown as a chip under the prompt. */
  chip?: boolean;
}

export const COMMANDS: Command[] = [
  {
    name: "year-of-experience",
    aliases: ["experience", "years-of-experience", "yoe", "years"],
    description: "How many years I have been shipping software",
    tool: { name: "Read", arg: "career.json" },
    chip: true,
  },
  {
    name: "projects",
    aliases: ["project", "ls"],
    description: "Featured projects, with live links and code",
    tool: { name: "Read", arg: "projects/*" },
    chip: true,
  },
  {
    name: "resume",
    aliases: ["cv", "download"],
    description: "Download my resume as a PDF",
    tool: { name: "Download", arg: "Lewis-Wang-Resume.pdf" },
    chip: true,
  },
  {
    name: "contact",
    aliases: ["email", "reach"],
    description: "Email, phone, GitHub and LinkedIn",
    tool: { name: "Read", arg: "contact.json" },
    chip: true,
  },
  {
    name: "work",
    aliases: ["career", "jobs", "history"],
    description: "Where I have worked, newest first",
    tool: { name: "Bash", arg: "git log --career" },
    chip: true,
  },
  {
    name: "stack",
    aliases: ["skills", "tech"],
    description: "Languages, frameworks, data and cloud I use",
    tool: { name: "Grep", arg: "skills" },
    chip: true,
  },
  {
    name: "whoami",
    aliases: ["about", "me"],
    description: "A short intro",
    tool: { name: "Read", arg: "README.md" },
  },
  {
    name: "education",
    aliases: ["edu", "degrees"],
    description: "Degrees",
    tool: { name: "Read", arg: "education.json" },
  },
  {
    name: "hire",
    aliases: ["sudo-hire"],
    description: "The short version for recruiters",
    tool: { name: "Bash", arg: "sudo hire lewis" },
  },
  {
    name: "portfolio",
    aliases: ["gui", "classic"],
    description: "Open the classic portfolio page",
    tool: { name: "Open", arg: "/portfolio" },
  },
  {
    name: "help",
    aliases: ["?", "commands"],
    description: "List every command",
    tool: { name: "Read", arg: "commands" },
  },
  {
    name: "clear",
    aliases: ["cls", "reset"],
    description: "Clear the conversation",
    tool: { name: "Clear", arg: "" },
  },
];

const normalise = (s: string) => s.trim().toLowerCase().replace(/^\//, "").replace(/\s+/g, "-");

/** Resolves "/projects", "/year-of-experience" or "sudo hire" to a command. */
export function findCommand(input: string): Command | null {
  const key = normalise(input);
  if (!key) return null;
  return COMMANDS.find((c) => c.name === key || c.aliases.includes(key)) ?? null;
}

/** True when the input should be handled as a slash command rather than sent to the model. */
export function isSlashInput(input: string): boolean {
  return input.trimStart().startsWith("/");
}

/** Commands whose name or alias starts with the typed prefix, best match first. */
export function matchCommands(input: string): Command[] {
  if (!isSlashInput(input)) return [];
  const key = normalise(input);
  if (!key) return COMMANDS;
  const byName = COMMANDS.filter((c) => c.name.startsWith(key));
  const byAlias = COMMANDS.filter(
    (c) => !byName.includes(c) && c.aliases.some((a) => a.startsWith(key)),
  );
  const byText = COMMANDS.filter(
    (c) =>
      !byName.includes(c) &&
      !byAlias.includes(c) &&
      (c.name.includes(key) || c.description.toLowerCase().includes(key)),
  );
  return [...byName, ...byAlias, ...byText];
}
