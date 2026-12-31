import { supabase } from "./client";

export type Design = { id: string; name: string; category: string; image: string | null };

export async function getDesigns(): Promise<Design[]> {
  const { data, error } = await supabase
    .from("designs")
    .select("slug, name, categories(name, sort_order), design_images(storage_path, sort_order)")
    .eq("is_active", true)
    .order("created_at")
    .order("name");
  if (error) throw new Error(error.message);
  return (data as any[]).map((d) => {
    const first = [...d.design_images].sort((a, b) => a.sort_order - b.sort_order)[0];
    return {
      id: d.slug,
      name: d.name,
      category: d.categories.name,
      image: first ? supabase.storage.from("designs").getPublicUrl(first.storage_path).data.publicUrl : null,
    };
  });
}
