import { Link } from "react-router";
import type { Design } from "../../lib/supabase/designs";

export function DesignImage({ design }: { design: Design }) {
  return design.image ? (
    <img src={design.image} alt={design.name} className="aspect-[3/4] w-full rounded object-cover" />
  ) : (
    <div className="flex aspect-[3/4] items-center justify-center rounded bg-neutral-200 text-sm text-neutral-600">Photo coming soon</div>
  );
}

export function DesignGrid({ items }: { items: Design[] }) {
  return (
    <div className="my-6 grid grid-cols-2 gap-5 md:grid-cols-4">
      {items.map((d) => (
        <Link key={d.id} to={`/designs/${d.id}`}>
          <DesignImage design={d} />
          <p className="mt-2 font-semibold">{d.name}</p>
          <p className="text-sm opacity-70">{d.category}</p>
        </Link>
      ))}
    </div>
  );
}
