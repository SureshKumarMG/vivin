import { useState } from "react";
import { Link } from "react-router";
import { designs, type Design } from "../../lib/data";

export function DesignGrid({ items }: { items: Design[] }) {
  return (
    <div className="my-6 grid grid-cols-2 gap-5 md:grid-cols-4">
      {items.map((d) => (
        <Link key={d.id} to={`/designs/${d.id}`}>
          <div className="aspect-[3/4] rounded" style={{ background: d.color }} />
          <p className="mt-2 font-semibold">{d.name}</p>
          <p className="text-sm opacity-70">{d.category}</p>
        </Link>
      ))}
    </div>
  );
}

export default function Designs() {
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
