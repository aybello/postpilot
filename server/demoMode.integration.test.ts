import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const port = 8797;
const baseUrl = `http://127.0.0.1:${port}`;
let server: ChildProcessWithoutNullStreams;

async function waitForHealth() {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return response;
    } catch {
      // The server may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("PostPilot health endpoint did not start in time");
}

describe("DEMO_MODE deployment configuration", () => {
  beforeAll(async () => {
    expect(process.env.DEMO_MODE).toBe("true");
    server = spawn(
      process.execPath,
      ["--import", "tsx", "server/index.ts"],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          PORT: String(port),
          NODE_ENV: "production",
          DEMO_MODE: process.env.DEMO_MODE,
        },
      },
    );
    await waitForHealth();
  });

  afterAll(() => {
    server?.kill("SIGTERM");
  });

  it("reports a healthy demo-mode server", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      demoMode: true,
    });
  });
});
