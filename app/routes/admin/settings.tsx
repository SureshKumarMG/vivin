import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase/client";

const field = "mt-1 w-full rounded border bg-transparent p-2";
const button = "rounded bg-brand px-5 py-2 text-on-brand disabled:opacity-60";

function check<T>({ data, error }: { data: T; error: { message: string } | null }) {
  if (error) throw new Error(error.message);
  return data;
}
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export default function AdminSettings() {
  const client = useQueryClient();
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: async () => check(await supabase.from("site_settings").select("*").single()),
  });
  const courses = useQuery({
    queryKey: ["admin-courses"],
    queryFn: async () => check(await supabase.from("courses").select("*").order("id")),
  });
  const save = useMutation({
    mutationFn: async (job: () => PromiseLike<{ data: unknown; error: { message: string } | null }>) => check(await job()),
    onSettled: () => client.invalidateQueries(),
  });
  const problem = settings.error ?? courses.error ?? save.error;

  if (settings.isPending || courses.isPending) return <p>Loading…</p>;
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <form className="grid content-start gap-3" onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        save.mutate(() => supabase.from("site_settings").update({
          address: text(f, "address"), phone: text(f, "phone"), whatsapp: text(f, "whatsapp"), hours: text(f, "hours"),
        }).eq("id", 1));
      }}>
        <h1 className="font-serif text-2xl">Shop details</h1>
        <label>Address<textarea name="address" maxLength={300} className={field} defaultValue={settings.data?.address} /></label>
        <label>Phone<input name="phone" maxLength={20} className={field} defaultValue={settings.data?.phone} /></label>
        <label>WhatsApp (10 digits)<input name="whatsapp" pattern="[6-9][0-9]{9}" className={field} defaultValue={settings.data?.whatsapp} /></label>
        <label>Opening hours<input name="hours" maxLength={100} className={field} defaultValue={settings.data?.hours} /></label>
        <button className={button} disabled={save.isPending}>Save details</button>
        {save.isSuccess && <p role="status">Saved.</p>}
        {problem && <p role="alert" className="text-red-600">{problem.message}</p>}
      </form>
      <div className="grid content-start gap-4">
        <h2 className="font-serif text-2xl">Courses</h2>
        {[...(courses.data ?? []), null].map((c) => (
          <form key={c?.id ?? `new-${courses.data?.length}`} className="flex flex-wrap gap-2 border-b pb-3" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const values = { name: text(f, "name"), duration: text(f, "duration") };
            save.mutate(() => c ? supabase.from("courses").update(values).eq("id", c.id) : supabase.from("courses").insert(values));
          }}>
            <input name="name" aria-label="Course name" placeholder="New course" required className="rounded border bg-transparent p-2" defaultValue={c?.name} />
            <input name="duration" aria-label="Duration" placeholder="Duration" className="w-28 rounded border bg-transparent p-2" defaultValue={c?.duration ?? ""} />
            <button className={button} disabled={save.isPending}>{c ? "Save" : "Add"}</button>
            {c && <button type="button" className="underline" onClick={() => save.mutate(() => supabase.from("courses").update({ is_active: !c.is_active }).eq("id", c.id))}>{c.is_active ? "Hide" : "Show"}</button>}
          </form>
        ))}
      </div>
    </div>
  );
}
