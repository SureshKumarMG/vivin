import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { designSchema, type DesignForm } from "../../lib/schemas/design";
import { supabase } from "../../lib/supabase/client";

type Row = {
  id: string; name: string; description: string | null; category_id: number; is_active: boolean;
  design_images: { id: string; storage_path: string }[];
};

const field = "mt-1 w-full rounded border bg-transparent p-2";
const empty: DesignForm = { name: "", categoryId: "", description: "" };
const bucket = () => supabase.storage.from("designs");

function check<T>({ data, error }: { data: T; error: { message: string } | null }) {
  if (error) throw new Error(error.message);
  return data;
}

async function savePhoto(designId: string, file: File, old: Row["design_images"]) {
  const path = `${designId}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
  check(await bucket().upload(path, file));
  check(await supabase.from("design_images").insert({ design_id: designId, storage_path: path }));
  if (old.length) {
    check(await supabase.from("design_images").delete().in("id", old.map((i) => i.id)));
    check(await bucket().remove(old.map((i) => i.storage_path)));
  }
}

export default function AdminDesigns() {
  const client = useQueryClient();
  const [editing, setEditing] = useState<Row | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<DesignForm>({
    resolver: zodResolver(designSchema),
    defaultValues: empty,
  });

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () => check(await supabase.from("categories").select("id, name").order("sort_order")),
  });
  const designs = useQuery({
    queryKey: ["admin-designs"],
    queryFn: async () =>
      check(await supabase.from("designs")
        .select("id, name, description, category_id, is_active, design_images(id, storage_path)")
        .order("created_at", { ascending: false })) as Row[],
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["admin-designs"] });

  function edit(row: Row | null) {
    setEditing(row);
    reset(row ? { name: row.name, categoryId: String(row.category_id), description: row.description ?? "" } : empty);
    if (fileInput.current) fileInput.current.value = "";
  }

  const save = useMutation({
    mutationFn: async (v: DesignForm) => {
      const file = fileInput.current?.files?.[0];
      if (file && (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)))
        throw new Error("Use a JPG, PNG or WebP photo under 5 MB");
      const values = { name: v.name, category_id: Number(v.categoryId), description: v.description || null };
      let id = editing?.id;
      if (id) check(await supabase.from("designs").update(values).eq("id", id));
      else {
        const slug = `${v.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${crypto.randomUUID().slice(0, 4)}`;
        const created = check(await supabase.from("designs").insert({ ...values, slug }).select("id").single());
        id = created!.id as string;
        setEditing({ id, ...values, is_active: true, design_images: [] });
      }
      if (file) await savePhoto(id!, file, editing?.design_images ?? []);
    },
    onSuccess: () => edit(null),
    onSettled: refresh,
  });

  const toggle = useMutation({
    mutationFn: async (row: Row) => check(await supabase.from("designs").update({ is_active: !row.is_active }).eq("id", row.id)),
    onSettled: refresh,
  });

  const problem = categories.error ?? designs.error ?? save.error ?? toggle.error;

  return (
    <div className="grid gap-10 md:grid-cols-[320px_1fr]">
      <form noValidate onSubmit={handleSubmit((v) => save.mutate(v))} className="grid content-start gap-3">
        <h1 className="font-serif text-2xl">{editing ? "Edit design" : "Add design"}</h1>
        <label>Name<input className={field} {...register("name")} /><span className="text-sm text-red-600">{errors.name?.message}</span></label>
        <label>Category
          <select className={field} {...register("categoryId")}>
            <option value="">Choose…</option>
            {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <span className="text-sm text-red-600">{errors.categoryId?.message}</span>
        </label>
        <label>Description<textarea className={field} {...register("description")} /><span className="text-sm text-red-600">{errors.description?.message}</span></label>
        <label>Photo<input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className={field} /></label>
        <button disabled={save.isPending} className="rounded bg-brand py-3 text-on-brand disabled:opacity-60">{save.isPending ? "Saving…" : "Save"}</button>
        {editing && <button type="button" onClick={() => edit(null)}>Cancel</button>}
        {problem && <p role="alert" className="text-red-600">{problem.message}</p>}
      </form>
      <ul>
        {designs.isPending && <li>Loading designs…</li>}
        {designs.data?.map((d) => (
          <li key={d.id} className="flex items-center gap-4 border-b py-3">
            {d.design_images[0]
              ? <img alt="" className="h-20 w-16 rounded object-cover" src={bucket().getPublicUrl(d.design_images[0].storage_path).data.publicUrl} />
              : <div className="h-20 w-16 rounded bg-neutral-200" />}
            <span className="mr-auto">{d.name}{!d.is_active && <em className="ml-2 text-sm opacity-70">Hidden</em>}</span>
            <button disabled={save.isPending} onClick={() => edit(d)} className="underline">Edit</button>
            <button disabled={toggle.isPending} onClick={() => toggle.mutate(d)} className="underline">{d.is_active ? "Hide" : "Show"}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
