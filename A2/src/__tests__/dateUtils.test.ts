import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentYear, add, isWithinRange, 
        isDateBefore, isSameDay, 
        getHolidays, isHoliday } from '../dateUtils.ts'
import { DATE_UNIT_TYPES } from "../constants.ts";

describe("dateUtils", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("getCurrentYear", () => {
    it("returns the current year (deterministic via fake timers)", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2030-06-01T00:00:00.000Z"));
      expect(getCurrentYear()).toBe(2030);
    });
  });

  describe("add", () => {
    it("adds days by default", () => {
      const base = new Date(2020, 0, 1, 12, 0, 0);
      const result = add(base, 1);
      expect(result.getFullYear()).toBe(2020);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(2);
    });

    it("adds weeks / months / years based on type", () => {
      const base = new Date(2020, 0, 1, 12, 0, 0);

      const plus2w = add(base, 2, DATE_UNIT_TYPES.WEEKS);
      expect(plus2w.getFullYear()).toBe(2020);
      expect(plus2w.getMonth()).toBe(0);
      expect(plus2w.getDate()).toBe(15);

      const plus1m = add(base, 1, DATE_UNIT_TYPES.MONTHS);
      expect(plus1m.getFullYear()).toBe(2020);
      expect(plus1m.getMonth()).toBe(1);
      expect(plus1m.getDate()).toBe(1);

      const plus3y = add(base, 3, DATE_UNIT_TYPES.YEARS);
      expect(plus3y.getFullYear()).toBe(2023);
      expect(plus3y.getMonth()).toBe(0);
      expect(plus3y.getDate()).toBe(1);
    });

    it("supports negative amounts", () => {
      const base = new Date(2020, 0, 10, 12, 0, 0);
      const result = add(base, -9, DATE_UNIT_TYPES.DAYS);
      expect(result.getFullYear()).toBe(2020);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(1);
    });

    it("throws on invalid date", () => {
      expect(() => add(new Date("invalid"), 1)).toThrowError(
        "Invalid date provided",
      );

      expect(() => add("2020-01-01" as unknown as Date, 1)).toThrowError(
        "Invalid date provided",
      );
    });

    it("throws on invalid amount", () => {
      expect(() => add(new Date(2020, 0, 1), NaN)).toThrowError(
        "Invalid amount provided",
      );
      expect(() =>
        add(new Date(2020, 0, 1), "1" as unknown as number),
      ).toThrowError("Invalid amount provided");
    });
  });

  describe("isWithinRange", () => {
    it("returns true only when date is strictly between from and to (exclusive)", () => {
      const from = new Date(2020, 0, 1, 0, 0, 0);
      const to = new Date(2020, 0, 10, 0, 0, 0);

      expect(isWithinRange(new Date(2020, 0, 5, 0, 0, 0), from, to)).toBe(true);
      expect(isWithinRange(new Date(2020, 0, 1, 0, 0, 0), from, to)).toBe(false);
      expect(isWithinRange(new Date(2020, 0, 10, 0, 0, 0), from, to)).toBe(false);
    });

    it("throws when from is after to", () => {
      const from = new Date(2020, 0, 10);
      const to = new Date(2020, 0, 1);
      expect(() => isWithinRange(new Date(2020, 0, 5), from, to)).toThrowError(
        "Invalid range: from date must be before to date",
      );
    });

    it("returns false when from equals to (exclusive boundaries)", () => {
      const from = new Date(2020, 0, 1);
      const to = new Date(2020, 0, 1);
      expect(isWithinRange(new Date(2020, 0, 1), from, to)).toBe(false);
    });
  });

  describe("isDateBefore", () => {
    it("returns true when date is before compareDate", () => {
      expect(isDateBefore(new Date(2020, 0, 1), new Date(2020, 0, 2))).toBe(true);
    });

    it("returns false when dates are the same", () => {
      expect(isDateBefore(new Date(2020, 0, 1), new Date(2020, 0, 1))).toBe(false);
    });

    it("returns false when date is after compareDate", () => {
      expect(isDateBefore(new Date(2020, 0, 2), new Date(2020, 0, 1))).toBe(false);
    });
  });

  describe("isSameDay", () => {
    it("returns true for same calendar day regardless of time", () => {
      const a = new Date(2020, 0, 1, 0, 0, 0);
      const b = new Date(2020, 0, 1, 23, 59, 59);
      expect(isSameDay(a, b)).toBe(true);
    });

    it("returns false for different days", () => {
      const a = new Date(2020, 0, 1, 23, 59, 59);
      const b = new Date(2020, 0, 2, 0, 0, 0);
      expect(isSameDay(a, b)).toBe(false);
    });
  });

  describe("getHolidays", () => {
    it("returns the expected holiday dates for a given year", async () => {
      vi.useFakeTimers();

      const promise = getHolidays(2024);
      vi.advanceTimersByTime(100);

      const holidays = await promise;
      expect(holidays).toHaveLength(3);
      expect(holidays[0]).toEqual(new Date(2024, 0, 1));
      expect(holidays[1]).toEqual(new Date(2024, 11, 25));
      expect(holidays[2]).toEqual(new Date(2024, 11, 31));
    });
  });

  describe("isHoliday", () => {
    it("resolves true for holidays", async () => {
      vi.useFakeTimers();

      const promise = isHoliday(new Date(2024, 11, 25, 8, 0, 0));
      vi.advanceTimersByTime(100);

      await expect(promise).resolves.toBe(true);
    });

    it("resolves false for non-holidays", async () => {
      vi.useFakeTimers();

      const promise = isHoliday(new Date(2024, 5, 15));
      vi.advanceTimersByTime(100);

      await expect(promise).resolves.toBe(false);
    });
  });
});