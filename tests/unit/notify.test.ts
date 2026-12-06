import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { isValidEmail, parseNotifyRequest } from "@/lib/notify";
import { NOTIFY_RATE_LIMIT, saveEmail, setRedisForTests } from "@/lib/notify-server";

/** Just enough of the Upstash client for saveEmail. */
class FakeRedis {
  counters = new Map<string, number>();
  hashes = new Map<string, Map<string, string>>();
  pipeline() {
    const ops: (() => unknown)[] = [];
    const chain = {
      incr: (key: string) => {
        ops.push(() => {
          const next = (this.counters.get(key) ?? 0) + 1;
          this.counters.set(key, next);
          return next;
        });
        return chain;
      },
      expire: () => {
        ops.push(() => 1);
        return chain;
      },
      exec: async () => ops.map((op) => op()),
    };
    return chain;
  }
  async hsetnx(key: string, field: string, value: string) {
    const hash = this.hashes.get(key) ?? new Map<string, string>();
    this.hashes.set(key, hash);
    if (hash.has(field)) return 0;
    hash.set(field, value);
    return 1;
  }
}

describe("parseNotifyRequest", () => {
  it("accepts and normalizes an email", () => {
    expect(parseNotifyRequest({ email: "  Hello@Example.COM ", company: "" })).toEqual({ kind: "email", email: "hello@example.com" });
  });

  it("treats a filled honeypot as a bot, whatever the email", () => {
    expect(parseNotifyRequest({ email: "hello@example.com", company: "Acme" })).toEqual({ kind: "bot" });
  });

  it.each([null, "x", {}, { email: 42 }, { email: "" }, { email: "no-at.example.com" }, { email: "a@b" }, { email: "a b@c.com" }])(
    "rejects %j",
    (raw) => {
      expect(parseNotifyRequest(raw)).toEqual({ kind: "invalid" });
    },
  );

  it("rejects emails longer than 254 characters", () => {
    expect(isValidEmail(`${"a".repeat(250)}@b.co`)).toBe(false);
  });
});

describe("saveEmail", () => {
  afterEach(() => setRedisForTests(undefined));

  it("answers unavailable without Upstash", async () => {
    setRedisForTests(null);
    expect(await saveEmail("hello@example.com", "1.1.1.1")).toBe("unavailable");
  });

  it("keeps the first sign-up date and answers saved for a repeat", async () => {
    const fake = new FakeRedis();
    setRedisForTests(fake as never);
    expect(await saveEmail("hello@example.com", "1.1.1.1", new Date("2026-12-06T01:00:00Z"))).toBe("saved");
    expect(await saveEmail("hello@example.com", "2.2.2.2", new Date("2026-12-07T01:00:00Z"))).toBe("saved");
    expect(Object.fromEntries(fake.hashes.get("ll:local:notify")!)).toEqual({ "hello@example.com": "2026-12-06T01:00:00.000Z" });
  });

  it("rate-limits one visitor and never stores the raw IP", async () => {
    const fake = new FakeRedis();
    setRedisForTests(fake as never);
    const now = new Date("2026-12-06T01:00:00Z");
    for (let i = 0; i < NOTIFY_RATE_LIMIT; i++) expect(await saveEmail(`p${i}@example.com`, "9.9.9.9", now)).toBe("saved");
    expect(await saveEmail("late@example.com", "9.9.9.9", now)).toBe("rate-limited");
    expect(await saveEmail("other@example.com", "8.8.8.8", now)).toBe("saved");
    expect([...fake.counters.keys()].some((key) => key.includes("9.9.9.9"))).toBe(false);
  });
});
