"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { COMMANDS, matchCommands } from "@/lib/terminal/commands";

export interface PromptInputHandle {
  focus: () => void;
}

interface Props {
  busy: boolean;
  history: string[];
  onSubmit: (text: string) => boolean;
  onInterrupt: () => void;
  onClear: () => void;
}

export const PromptInput = forwardRef<PromptInputHandle, Props>(function PromptInput(
  { busy, history, onSubmit, onInterrupt, onClear },
  ref,
) {
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState(0);
  const [menuClosed, setMenuClosed] = useState(false);
  const historyIndex = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({ focus: () => textareaRef.current?.focus() }));

  const matches = menuClosed || value.includes(" ") ? [] : matchCommands(value);
  const menuOpen = matches.length > 0;
  const active = matches[Math.min(selected, matches.length - 1)];

  const update = (next: string) => {
    setValue(next);
    setSelected(0);
    setMenuClosed(false);
    historyIndex.current = null;
  };

  const send = (text: string) => {
    if (onSubmit(text)) update("");
  };

  const recall = (direction: -1 | 1) => {
    if (history.length === 0) return;
    const current = historyIndex.current ?? history.length;
    const next = current + direction;
    if (next < 0) return;
    if (next >= history.length) {
      historyIndex.current = null;
      setValue("");
      return;
    }
    historyIndex.current = next;
    setValue(history[next]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (busy) onInterrupt();
      else if (menuOpen) setMenuClosed(true);
      else update("");
      return;
    }
    if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      onClear();
      return;
    }
    if (menuOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setSelected((s) => (s + step + matches.length) % matches.length);
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        update(`/${active.name}`);
        return;
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send(`/${active.name}`);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(value);
      return;
    }
    if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !value.includes("\n")) {
      e.preventDefault();
      recall(e.key === "ArrowUp" ? -1 : 1);
    }
  };

  return (
    <div>
      <div className="flex gap-2 rounded-md border border-sand-7 px-3 py-2 transition-colors focus-within:border-sand-9">
        <span className="select-none text-sand-11" aria-hidden>
          &gt;
        </span>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => update(e.target.value)}
          onKeyDown={onKeyDown}
          rows={Math.min(6, value.split("\n").length)}
          maxLength={500}
          autoFocus
          spellCheck={false}
          aria-label="Ask about Zane or type / for commands"
          role="combobox"
          aria-expanded={menuOpen}
          aria-controls="command-menu"
          aria-activedescendant={menuOpen ? `cmd-${active.name}` : undefined}
          placeholder={busy ? "" : 'Try "what was your hardest project?" or /projects'}
          className="min-w-0 flex-1 resize-none bg-transparent text-sand-12 caret-orange-11 outline-none term-input placeholder:text-sand-9"
        />
      </div>

      {menuOpen ? (
        <ul id="command-menu" role="listbox" className="mt-1 px-3">
          {matches.map((c, i) => (
            <li
              key={c.name}
              id={`cmd-${c.name}`}
              role="option"
              aria-selected={c === active}
              onMouseDown={(e) => {
                e.preventDefault();
                send(`/${c.name}`);
              }}
              onMouseEnter={() => setSelected(i)}
              className={`flex cursor-pointer gap-3 ${c === active ? "text-orange-11" : "text-sand-11"}`}
            >
              <span className="w-44 shrink-0 sm:w-52">/{c.name}</span>
              <span className="truncate">{c.description}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-1 flex justify-between gap-4 px-3 text-sand-10">
          <span>
            <span className="text-sand-11">/</span> for commands · <span className="text-sand-11">↑</span> history
            {busy ? (
              <>
                {" "}
                · <span className="text-sand-11">esc</span> to interrupt
              </>
            ) : null}
          </span>
          <span className="hidden sm:inline">grounded on Zane&apos;s knowledge base</span>
        </div>
      )}

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {COMMANDS.filter((c) => c.chip).map((c) => (
          <button
            key={c.name}
            type="button"
            disabled={busy}
            onClick={() => {
              onSubmit(`/${c.name}`);
              textareaRef.current?.focus();
            }}
            title={c.description}
            className="shrink-0 rounded-full border border-sand-7 px-3 py-0.5 text-sand-11 transition-colors hover:border-orange-8 hover:text-orange-11 disabled:opacity-40"
          >
            /{c.name}
          </button>
        ))}
      </div>
    </div>
  );
});
