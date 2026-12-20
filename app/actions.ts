"use server";

import { revalidatePath } from "next/cache";
import { cleanName, cleanPhone, openTimes } from "@/lib/slots";
import { supabase } from "@/lib/supabase";

export type BookingResult =
  | { status: "idle" }
  | { status: "booked"; name: string; date: string; time: string }
  | { status: "unavailable"; message: string }
  | { status: "error"; message: string };

const UNIQUE_VIOLATION = "23505";

export async function bookSlot(_previous: BookingResult, form: FormData): Promise<BookingResult> {
  const date = String(form.get("date") ?? "");
  const time = String(form.get("time") ?? "");
  const name = cleanName(String(form.get("name") ?? ""));
  const phone = cleanPhone(String(form.get("phone") ?? ""));

  if (!name) return { status: "error", message: "Please enter your name." };
  if (!phone) return { status: "error", message: "Please enter a 10-digit mobile number." };

  if (!openTimes(date, new Date()).includes(time)) {
    revalidatePath("/");
    return { status: "unavailable", message: "That time can no longer be booked. Please pick another." };
  }

  try {
    // No "is it free?" check first: the database's unique rule decides who gets the slot.
    const { error } = await supabase().from("bookings").insert({
      slot_date: date,
      slot_time: time,
      patient_name: name,
      patient_phone: phone,
    });

    if (error?.code === UNIQUE_VIOLATION) {
      revalidatePath("/");
      return { status: "unavailable", message: "Sorry, that slot was just taken. Please pick another." };
    }
    if (error) throw new Error(`${error.code}: ${error.message}`);
  } catch (error) {
    console.error("Booking failed:", error instanceof Error ? error.message : error);
    return { status: "error", message: "We couldn't confirm your booking. Please try again." };
  }

  revalidatePath("/");
  return { status: "booked", name, date, time };
}
