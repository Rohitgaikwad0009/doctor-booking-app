import assert from "node:assert/strict";
import { test } from "node:test";
import { bookableDates, cleanName, cleanPhone, formatDate, formatTime, openTimes, SLOT_TIMES } from "../lib/slots.ts";

// Monday 21 Dec 2026, 10:00 in India.
const monday10am = new Date("2026-12-21T10:00:00+05:30");

test("16 half-hour slots from 09:00 to 16:30", () => {
  assert.equal(SLOT_TIMES.length, 16);
  assert.equal(SLOT_TIMES[0], "09:00");
  assert.equal(SLOT_TIMES[1], "09:30");
  assert.equal(SLOT_TIMES.at(-1), "16:30");
});

test("14 days ahead without Sundays", () => {
  const dates = bookableDates(monday10am);
  assert.equal(dates.length, 12);
  assert.equal(dates[0], "2026-12-21");
  assert.equal(dates.at(-1), "2027-01-02");
  assert.ok(!dates.includes("2026-12-27"));
});

test("today follows India time, not UTC", () => {
  // 00:30 on Tuesday in India is still Monday in UTC.
  assert.equal(bookableDates(new Date("2026-12-21T19:00:00Z"))[0], "2026-12-22");
});

test("times that have started are hidden today only", () => {
  assert.equal(openTimes("2026-12-21", monday10am)[0], "10:30");
  assert.equal(openTimes("2026-12-22", monday10am).length, 16);
  assert.deepEqual(openTimes("2026-12-21", new Date("2026-12-21T16:30:00+05:30")), []);
});

test("Sundays, past, distant and nonsense dates have no times", () => {
  for (const date of ["2026-12-27", "2026-12-19", "2027-06-01", "nonsense", ""]) {
    assert.deepEqual(openTimes(date, monday10am), []);
  }
});

test("phone numbers are cleaned or rejected", () => {
  for (const ok of ["9876543210", "98765 43210", "+91 98765-43210", "09876543210"]) {
    assert.equal(cleanPhone(ok), "9876543210");
  }
  for (const bad of ["", "12345", "1234567890", "98765432101", "98765abc43210"]) {
    assert.equal(cleanPhone(bad), null);
  }
});

test("names are cleaned or rejected", () => {
  assert.equal(cleanName("  Asha   Rao "), "Asha Rao");
  assert.equal(cleanName("   "), null);
  assert.equal(cleanName("x".repeat(101)), null);
});

test("dates and times read naturally", () => {
  assert.equal(formatDate("2026-12-21"), "Monday, 21 Dec 2026");
  assert.equal(formatTime("09:00"), "9:00 AM");
  assert.equal(formatTime("12:30"), "12:30 PM");
  assert.equal(formatTime("16:30"), "4:30 PM");
});
