import { afterEach, expect, it, vi } from "vitest";
import { playCommand } from "./pacing";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("separates thinking, tool execution, summary and progressive output", async () => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  const emit = vi.fn();
  const run = playCommand("projects", new AbortController().signal, emit);
  expect(emit).toHaveBeenCalledWith("Thinking", 0);
  await vi.advanceTimersByTimeAsync(599);
  expect(emit).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(emit).toHaveBeenLastCalledWith("Reading", 0);
  await vi.advanceTimersByTimeAsync(900);
  expect(emit).toHaveBeenLastCalledWith("Synthesizing", 0);
  await vi.advanceTimersByTimeAsync(400);
  expect(emit).toHaveBeenLastCalledWith("Output", 1);
  await vi.advanceTimersByTimeAsync(80);
  expect(emit).toHaveBeenLastCalledWith("Output", 2);
  await vi.runAllTimersAsync();
  await run;
  expect(emit).toHaveBeenLastCalledWith("Output", 4);
});

it.each([100, 800, 1600, 1920])("stops all pending output on Esc at %i ms", async (ms) => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  const controller = new AbortController();
  const emit = vi.fn();
  const run = playCommand("work", controller.signal, emit);
  await vi.advanceTimersByTimeAsync(ms);
  const count = emit.mock.calls.length;
  controller.abort();
  await expect(run).rejects.toMatchObject({ name: "AbortError" });
  await vi.runAllTimersAsync();
  expect(emit).toHaveBeenCalledTimes(count);
});
