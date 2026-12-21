import { COMMANDS, type CommandName } from "@/lib/terminal/commands";
import { degrees, profile, projects, roles, skillGroups, stats } from "@/lib/data";

const link = "text-indigo-11 underline underline-offset-4 hover:text-indigo-12";

function shortHash(text: string): string {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function Experience() {
  const years = stats.find((s) => s.label === "Years of experience");
  const companies = stats.find((s) => s.label === "Companies");
  return (
    <div>
      <p>
        <span className="text-orange-11 font-semibold">
          {years?.value}
          {years?.suffix} years
        </span>{" "}
        of shipping production software.
      </p>
      <p className="text-sand-11">
        {companies?.value} companies, from TikTok scale to a founder-led startup. Run{" "}
        <span className="text-sand-12">/work</span> for the full history.
      </p>
    </div>
  );
}

function Projects({ visible }: { visible: number }) {
  return (
    <div className="space-y-4">
      {projects.slice(0, visible).map((p) => (
        <div key={p.name}>
          <p>
            <span className="font-semibold text-sand-12">{p.name}</span>{" "}
            <span className="text-sand-11">[{p.label}]</span>
          </p>
          <p className="text-sand-11">{p.tagline}</p>
          <p className="text-sand-10">{p.tech.join(", ")}</p>
          <p className="flex flex-wrap gap-x-4">
            {p.live ? (
              <a href={p.live} target="_blank" rel="noreferrer" className={link}>
                live ↗
              </a>
            ) : null}
            {p.github ? (
              <a href={p.github} target="_blank" rel="noreferrer" className={link}>
                code ↗
              </a>
            ) : null}
            {p.wechat ? <span className="text-sand-11">{p.wechat}</span> : null}
          </p>
        </div>
      ))}
    </div>
  );
}

function Resume() {
  return (
    <p>
      Your download should have started. If it did not,{" "}
      <a href={profile.resume} download className={link}>
        open the PDF
      </a>
      .
    </p>
  );
}

function Contact({ visible }: { visible: number }) {
  const rows: [string, string, string][] = [
    ["email", profile.email, `mailto:${profile.email}`],
    ["phone", profile.phone, profile.phoneHref],
    ["github", profile.github.replace("https://", ""), profile.github],
    ["linkedin", "linkedin.com/in/zian-wang", profile.linkedin],
    ["location", profile.location, ""],
  ];
  return (
    <div>
      {rows.slice(0, visible).map(([key, value, href]) => (
        <p key={key} className="flex gap-3">
          <span className="w-20 shrink-0 text-sand-11">{key}</span>
          {href ? (
            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={link}>
              {value}
            </a>
          ) : (
            <span>{value}</span>
          )}
        </p>
      ))}
      <p className="mt-2 text-green-11">● {profile.availability}</p>
    </div>
  );
}

function Work({ visible }: { visible: number }) {
  return (
    <div className="space-y-3">
      {roles.slice(0, visible).map((r, i) => (
        <div key={r.company}>
          <p>
            <span className="text-amber-11">* {shortHash(r.company + r.period)}</span>{" "}
            {i === 0 ? <span className="text-green-11">(HEAD → present) </span> : null}
            <span className="font-semibold text-sand-12">{r.company}</span>
            <span className="text-sand-11"> · {r.role}</span>
          </p>
          <p className="pl-4 text-sand-11">
            {r.period} · {r.location}
          </p>
          <p className="pl-4">{r.summary}</p>
        </div>
      ))}
    </div>
  );
}

function Stack({ visible }: { visible: number }) {
  return (
    <div>
      {skillGroups.slice(0, visible).map((g) => (
        <p key={g.title} className="flex gap-3">
          <span className="w-32 shrink-0 text-sand-11">{g.title}</span>
          <span>{g.items.join(", ")}</span>
        </p>
      ))}
    </div>
  );
}

function Whoami() {
  return (
    <div>
      <p>
        <span className="font-semibold">{profile.name}</span>
        <span className="text-sand-11"> · {profile.role} · {profile.location}</span>
      </p>
      <p className="mt-1">{profile.intro}</p>
    </div>
  );
}

function Education({ visible }: { visible: number }) {
  return (
    <div>
      {degrees.slice(0, visible).map((d) => (
        <p key={d.degree}>
          {d.degree} <span className="text-sand-11">· {d.school}</span>
        </p>
      ))}
    </div>
  );
}

function Hire() {
  return (
    <div>
      <p className="text-sand-11">[sudo] password for recruiter: ********</p>
      <p className="text-green-11">✓ Access granted.</p>
      <p className="mt-1">
        {profile.name} is <span className="text-green-11">{profile.availability.toLowerCase()}</span>. Fastest path:{" "}
        <a href={`mailto:${profile.email}`} className={link}>
          {profile.email}
        </a>{" "}
        or grab the{" "}
        <a href={profile.resume} download className={link}>
          resume
        </a>
        .
      </p>
    </div>
  );
}

function Help({ visible }: { visible: number }) {
  return (
    <div>
      {COMMANDS.slice(0, visible).map((c) => (
        <p key={c.name} className="flex gap-3">
          <span className="w-44 shrink-0 text-sand-12">/{c.name}</span>
          <span className="text-sand-11">{c.description}</span>
        </p>
      ))}
      {visible === COMMANDS.length && <p className="mt-2 text-sand-11">
        Anything else is sent to the grounded assistant. Keys: <span className="text-sand-12">tab</span> completes,{" "}
        <span className="text-sand-12">↑ ↓</span> recall history, <span className="text-sand-12">esc</span>{" "}
        interrupts, <span className="text-sand-12">ctrl+l</span> clears.
      </p>}
    </div>
  );
}

function Portfolio() {
  return (
    <p>
      Opening{" "}
      <a href="/portfolio" className={link}>
        /portfolio
      </a>
      …
    </p>
  );
}

const OUTPUTS: Record<Exclude<CommandName, "clear">, (props: { visible: number }) => React.ReactElement> = {
  "year-of-experience": Experience,
  projects: Projects,
  resume: Resume,
  contact: Contact,
  work: Work,
  stack: Stack,
  whoami: Whoami,
  education: Education,
  hire: Hire,
  help: Help,
  portfolio: Portfolio,
};

export function CommandOutput({ command, visible }: { command: CommandName; visible: number }) {
  if (command === "clear") return null;
  const Output = OUTPUTS[command];
  return <Output visible={visible} />;
}
