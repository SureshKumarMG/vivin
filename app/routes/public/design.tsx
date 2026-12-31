import { Link, useParams } from "react-router";
import { designs } from "../../lib/data";

export default function DesignDetail() {
  const { id } = useParams();
  const d = designs.find((x) => x.id === id);
  if (!d) return <p>Design not found. <Link to="/designs" className="underline">See all designs</Link></p>;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="aspect-[3/4] max-w-sm rounded" style={{ background: d.color }} />
      <div>
        <h1 className="font-serif text-3xl">{d.name}</h1>
        <p className="my-4">{d.category}. Price is confirmed after measurement.</p>
        <Link to={`/stitching?design=${d.id}`} className="inline-block rounded bg-brand px-6 py-3 text-on-brand">Book this design</Link>
      </div>
    </div>
  );
}
