import { describe, expect, it } from "vitest";
import { formatDate, sameDay } from "@/lib/dates";

describe("page dates", () => {
  // Checks: a date written as a short month, day and year.
  // Expected: "Nov 4, 2026".
  it("reads as a short date", () => {
    expect(formatDate("2026-11-04T18:00:00.000Z")).toBe("Nov 4, 2026");
  });

  // Checks: just after midnight UTC, which is still the evening before in Central time.
  // Expected: the Central date, Nov 3, not UTC's Nov 4.
  it("uses Central time, not UTC", () => {
    expect(formatDate("2026-11-04T03:00:00.000Z")).toBe("Nov 3, 2026");
  });

  // Checks: a revision later the same Central day, and one the next day.
  // Expected: the same day, then a different one, so a same-day revision shows no Updated date.
  it("compares calendar days in Central time", () => {
    const published = "2026-11-04T15:00:00.000Z";
    expect([
      sameDay(published, "2026-11-05T02:00:00.000Z"),
      sameDay(published, "2026-11-05T15:00:00.000Z"),
    ]).toEqual([true, false]);
  });
});
