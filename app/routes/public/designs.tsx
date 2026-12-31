import { useState } from "react";
import { useLoaderData } from "react-router";
import { DesignGrid } from "../../components/designs/grid";
import { getDesigns } from "../../lib/supabase/designs";

export async function loader() {
  return { designs: await getDesigns() };
}

export default function Designs() {
  const { designs } = useLoaderData<typeof loader>();
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(designs.map((d) => d.category))];
  return (
    <>
      <h1 className="mb-4 font-serif text-3xl">Designs for stitching</h1>
      <select aria-label="Category" className="rounded border bg-transparent p-2" value={category} onChange={(e) => setCategory(e.target.value)}>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <DesignGrid items={designs.filter((d) => category === "All" || d.category === category)} />
    </>
  );
}
