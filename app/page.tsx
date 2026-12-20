import { bookableDates, openTimes } from "@/lib/slots";
import { supabase } from "@/lib/supabase";
import { BookingForm } from "./booking-form";

/** Free times on a date, or null if the database couldn't be reached. */
async function loadFreeTimes(date: string, now: Date): Promise<string[] | null> {
  try {
    // Only the times are read, so patient details never leave the database.
    const { data, error } = await supabase()
      .from("bookings")
      .select("slot_time")
      .eq("slot_date", date);
    if (error) throw new Error(`${error.code}: ${error.message}`);

    const taken = new Set(data.map((row) => String(row.slot_time).slice(0, 5)));
    return openTimes(date, now).filter((time) => !taken.has(time));
  } catch (error) {
    console.error("Loading slots failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const { date: requested } = await searchParams;
  const now = new Date();
  const dates = bookableDates(now);
  // Without a valid choice, open on the first day that still has times left.
  const date =
    dates.find((d) => d === requested) ?? dates.find((d) => openTimes(d, now).length > 0) ?? dates[0];

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <BookingForm dates={dates} date={date} freeTimes={await loadFreeTimes(date, now)} />
    </main>
  );
}
