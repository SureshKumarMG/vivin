import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase/client";

const statuses = ["new", "confirmed", "stitching", "delivered", "cancelled"];

export default function AdminBookings() {
  const client = useQueryClient();
  const bookings = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("stitching_bookings")
        .select("id, name, mobile, visit_date, notes, status, designs(name)")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data as any[];
    },
  });
  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("stitching_bookings").update({ status }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["bookings"] }),
  });
  const problem = bookings.error ?? update.error;

  if (bookings.isPending) return <p>Loading bookings…</p>;
  return (
    <>
      <h1 className="mb-4 font-serif text-2xl">Bookings</h1>
      {problem && <p role="alert" className="text-red-600">{problem.message}</p>}
      {bookings.data?.length === 0 && <p>No bookings yet.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <tbody>
            {bookings.data?.map((b) => (
              <tr key={b.id} className="border-b align-top">
                <td className="py-3 pr-4"><b>{b.name}</b><br /><a href={`tel:${b.mobile}`} className="underline">{b.mobile}</a></td>
                <td className="py-3 pr-4">{b.designs?.name ?? "Own design"}<br />{b.notes}</td>
                <td className="py-3 pr-4 whitespace-nowrap">{b.visit_date}</td>
                <td className="py-3">
                  <select aria-label="Status" className="rounded border bg-transparent p-1" value={b.status} onChange={(e) => update.mutate({ id: b.id, status: e.target.value })}>
                    {statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
