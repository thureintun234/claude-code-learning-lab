import { describe, expect, it } from "vitest";
import { isDateOnly, isOverdue, localToday } from "@/lib/dates";

describe("dates", () => {
  const noon = new Date(2026, 5, 15, 12, 0, 0); // local time, so the test is time-zone proof

  it("formats today in local time", () => {
    expect(localToday(noon)).toBe("2026-06-15");
  });

  it("is overdue only once the local day has passed", () => {
    expect(isOverdue("2026-06-14", false, noon)).toBe(true);
    expect(isOverdue("2026-06-15", false, noon)).toBe(false);
    expect(isOverdue(null, false, noon)).toBe(false);
  });

  it("never marks a done issue overdue", () => {
    expect(isOverdue("2020-01-01", true, noon)).toBe(false);
  });

  it("rejects impossible dates", () => {
    expect(isDateOnly("2026-13-01")).toBe(false);
    expect(isDateOnly("26-1-1")).toBe(false);
    expect(isDateOnly("2024-02-29")).toBe(true);
  });
});
