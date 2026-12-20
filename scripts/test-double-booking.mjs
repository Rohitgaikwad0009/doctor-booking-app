// Sends 20 bookings for one slot at the same moment, straight to the database.
// Exactly one must win. Run with: npm run test:double-booking
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("Fill in SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const ATTEMPTS = 20;

// A Monday far in the future, so no real patient's slot is touched.
const results = await Promise.all(
  Array.from({ length: ATTEMPTS }, (_, i) =>
    db
      .from("bookings")
      .insert({
        slot_date: "2099-01-05",
        slot_time: "09:00",
        patient_name: `Double-booking test ${i + 1}`,
        patient_phone: "9999999999",
      })
      .select("id"),
  ),
);

const ids = results.flatMap((r) => r.data?.map((row) => row.id) ?? []);
const refused = results.filter((r) => r.error?.code === "23505").length;
const other = results.filter((r) => r.error && r.error.code !== "23505");

console.log(`Booked: ${ids.length}, refused as already taken: ${refused}, other errors: ${other.length}`);
if (other.length) console.log("First other error:", other[0].error.code, other[0].error.message);

let cleaned = true;
if (ids.length) {
  // Deletes only the rows this run created.
  const { error } = await db.from("bookings").delete().in("id", ids);
  cleaned = !error;
  console.log(error ? `Clean-up failed: ${error.message}` : "Test booking removed.");
}

const passed = ids.length === 1 && refused === ATTEMPTS - 1 && cleaned;
console.log(passed ? "PASS" : "FAIL");
process.exitCode = passed ? 0 : 1;
