import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { POST } from "./route";

it.each([null, { question: 42 }, { question: "Hi", history: [{ role: "system", content: "Untrusted" }] }])("rejects invalid chat input %j", async (body) => {
  const req = new NextRequest("http://localhost/api/chat", { method: "POST", body: JSON.stringify(body) });
  expect((await POST(req)).status).toBe(400);
});
