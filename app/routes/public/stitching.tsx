import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router";
import { designs } from "../../lib/data";
import { bookingSchema, type Booking } from "../../lib/schemas/booking";

const field = "mt-1 w-full rounded border bg-transparent p-2";

export default function Stitching() {
  const [params] = useSearchParams();
  const { register, handleSubmit, reset, formState: { errors, isSubmitSuccessful } } = useForm<Booking>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { name: "", mobile: "", design: params.get("design") ?? "own", visitDate: "", notes: "" },
  });
  const error = (k: keyof Booking) => errors[k] && <span className="text-sm text-red-600">{errors[k]?.message}</span>;
  return (
    <form noValidate className="grid max-w-md gap-4" onSubmit={handleSubmit(() => reset(undefined, { keepIsSubmitSuccessful: true }))}>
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
      <button className="rounded bg-brand py-3 text-on-brand">Request booking</button>
      {isSubmitSuccessful && <p role="status">Form checked. Saving bookings is not connected yet.</p>}
    </form>
  );
}
