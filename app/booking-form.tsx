"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { dateParts, formatDate, formatTime } from "@/lib/slots";
import { bookSlot, type BookingResult } from "./actions";

type Props = { dates: string[]; date: string; freeTimes: string[] | null };

const INPUT = "mt-1 block min-h-14 w-full rounded-xl border-2 border-slate-400 bg-white px-4 text-lg";
const PRIMARY =
  "flex min-h-14 w-full items-center justify-center rounded-xl bg-teal-700 px-4 text-xl font-semibold text-white disabled:opacity-60";

export function BookingForm({ dates, date, freeTimes }: Props) {
  const [result, submit, pending] = useActionState<BookingResult, FormData>(bookSlot, { status: "idle" });
  const [chosen, setChosen] = useState<{ date: string; time: string } | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLFormElement>(null);

  // A choice stops counting when the day changes or someone else takes the slot.
  const time = chosen?.date === date && freeTimes?.includes(chosen.time) ? chosen.time : null;

  useEffect(() => {
    if (result.status === "booked" || result.status === "unavailable") topRef.current?.scrollIntoView();
  }, [result]);

  useEffect(() => {
    if (time) detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [time]);

  if (result.status === "booked") {
    return (
      <div ref={topRef} role="status" className="rounded-2xl border-2 border-teal-700 bg-white p-6 text-center">
        <h1 className="text-3xl font-bold text-teal-800">Booking confirmed</h1>
        <p className="mt-4 break-words">Thank you, {result.name}.</p>
        <p className="mt-4 text-xl font-semibold">{formatDate(result.date)}</p>
        <p className="text-3xl font-bold">{formatTime(result.time)}</p>
        <p className="mt-4">Please take a screenshot to keep these details.</p>
        {/* A full page load clears the finished booking. */}
        <button type="button" onClick={() => window.location.assign("/")} className={`mt-6 ${PRIMARY}`}>
          Book another
        </button>
      </div>
    );
  }

  return (
    <div ref={topRef}>
      <h1 className="text-3xl font-bold">Book an appointment</h1>

      {result.status === "unavailable" && !time && (
        <p role="alert" className="mt-4 rounded-xl border-2 border-red-700 bg-red-50 p-4 font-semibold text-red-900">
          {result.message}
        </p>
      )}

      <h2 className="mt-6 text-xl font-semibold">1. Pick a date</h2>
      <nav aria-label="Dates" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-3">
        {dates.map((d) => {
          const { weekday, day, month } = dateParts(d);
          const selected = d === date;
          return (
            <Link
              key={d}
              href={`/?date=${d}`}
              scroll={false}
              prefetch={false}
              aria-label={formatDate(d)}
              aria-current={selected ? "date" : undefined}
              className={`flex min-h-20 min-w-20 shrink-0 flex-col items-center justify-center rounded-xl border-2 ${
                selected ? "border-teal-700 bg-teal-700 text-white" : "border-slate-400 bg-white"
              }`}
            >
              <span className="text-base">{weekday.slice(0, 3)}</span>
              <span className="text-xl font-bold">
                {day} {month}
              </span>
            </Link>
          );
        })}
      </nav>

      <h2 className="mt-5 text-xl font-semibold">2. Pick a time</h2>
      <p>{formatDate(date)}</p>
      {freeTimes === null ? (
        <p role="alert" className="mt-3 rounded-xl border-2 border-red-700 bg-red-50 p-4 text-red-900">
          We couldn&apos;t load the free times. Please refresh the page.
        </p>
      ) : freeTimes.length === 0 ? (
        <p className="mt-3 rounded-xl border-2 border-slate-300 bg-white p-4">
          No free times on this day. Please pick another date.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {freeTimes.map((t) => (
            <button
              key={t}
              type="button"
              disabled={pending}
              aria-pressed={t === time}
              onClick={() => setChosen({ date, time: t })}
              className={`min-h-14 rounded-xl border-2 text-xl font-semibold ${
                t === time ? "border-teal-700 bg-teal-700 text-white" : "border-slate-400 bg-white"
              }`}
            >
              {formatTime(t)}
            </button>
          ))}
        </div>
      )}

      {time && (
        <form ref={detailsRef} action={submit} className="mt-8 space-y-4">
          <h2 className="text-xl font-semibold">3. Your details</h2>
          <input type="hidden" name="date" value={date} />
          <input type="hidden" name="time" value={time} />
          <label className="block font-medium">
            Name
            <input
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT}
            />
          </label>
          <label className="block font-medium">
            Mobile number
            <input
              name="phone"
              type="tel"
              required
              maxLength={20}
              autoComplete="tel"
              placeholder="10-digit number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={INPUT}
            />
          </label>
          <p className="font-semibold">
            {formatDate(date)} at {formatTime(time)}
          </p>
          {result.status === "error" && (
            <p role="alert" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 text-red-900">
              {result.message}
            </p>
          )}
          <button type="submit" disabled={pending} className={PRIMARY}>
            {pending ? "Booking..." : "Confirm booking"}
          </button>
        </form>
      )}
    </div>
  );
}
