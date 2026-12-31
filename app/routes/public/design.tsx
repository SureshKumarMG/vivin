import { Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { DesignImage } from "../../components/designs/grid";
import { getDesigns } from "../../lib/supabase/designs";

export async function loader({ params }: LoaderFunctionArgs) {
  const design = (await getDesigns()).find((d) => d.id === params.id);
  if (!design) throw new Response("Design not found", { status: 404 });
  return { design };
}

export default function DesignDetail() {
  const { design } = useLoaderData<typeof loader>();
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="max-w-sm"><DesignImage design={design} /></div>
      <div>
        <h1 className="font-serif text-3xl">{design.name}</h1>
        <p className="my-4">{design.category}. Price is confirmed after measurement.</p>
        <Link to={`/stitching?design=${design.id}`} className="inline-block rounded bg-brand px-6 py-3 text-on-brand">Book this design</Link>
      </div>
    </div>
  );
}
