import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLoaderData, useSearchParams } from "react-router";
import { Turnstile } from "../../components/forms/turnstile";
import { bookingSchema, type Booking } from "../../lib/schemas/booking";
import { supabase } from "../../lib/supabase/client";
import { getDesigns } from "../../lib/supabase/designs";

const field = "mt-1 w-full rounded border bg-transparent p-2";

export async function loader() {
  return { designs: await getDesigns() };
}

export default function Stitching() {
  const { designs } = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const [token, setToken] = useState("");
  const [widget, setWidget] = useState(0);
  const [message, setMessage] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Booking>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { name: "", mobile: "", design: params.get("design") ?? "own", visitDate: "", notes: "" },
  });
  const error = (k: keyof Booking) => errors[k] && <span className="text-sm text-red-600">{errors[k]?.message}</span>;

  async function send(values: Booking) {
    setMessage("");
    const { error } = await supabase.functions.invoke("submit-booking", { body: { ...values, token } });
    if (error) {
      const body = await error.context?.json?.().catch(() => null);
      setMessage(body?.error ?? "Could not send. Please try again.");
    } else {
      reset();
      setMessage("Booking request received. We will call you to confirm.");
    }
    // A Turnstile token works only once
    setToken("");
    setWidget((n) => n + 1);
  }

  return (
    <form noValidate className="grid max-w-md gap-4" onSubmit={handleSubmit(send)}>
      <h1 className="font-serif text-3xl">Book stitching</h1>
      <label>Name<input className={field} {...register("name")} />{error("name")}</label>
      <label>Mobile number<input type="tel" className={field} {...register("mobile")} />{error("mobile")}</label>
      <label>Design
        <select className={field} {...register("design")}>
          <option value="own">My own design</option>
          {designs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      <label>Preferred visit date<input type="date" className={field} {...register("visitDate")} />{error("visitDate")}</label>
      <label>Notes<textarea className={field} {...register("notes")} />{error("notes")}</label>
      <Turnstile key={widget} onToken={setToken} />
      <button disabled={!token || isSubmitting} className="rounded bg-brand py-3 text-on-brand disabled:opacity-60">{isSubmitting ? "Sending…" : "Request booking"}</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
