import { Link, useLoaderData } from "react-router";
import { DesignGrid } from "../../components/designs/grid";
import { getDesigns } from "../../lib/supabase/designs";

const steps = [
  ["Choose a design", "Pick from the gallery or bring your own idea."],
  ["Visit for measurement", "We take measurements and discuss fabric and price."],
  ["Trial and collect", "Try it on, we adjust the fit, and you take it home."],
];

export async function loader() {
  return { designs: await getDesigns() };
}

export default function Home() {
  const { designs } = useLoaderData<typeof loader>();
  return (
    <>
      <section className="-mx-[5vw] -mt-10 bg-neutral-100 px-[5vw] py-24 dark:bg-neutral-900">
        <h1 className="max-w-xl font-serif text-5xl">Made for your occasion, stitched to your measure</h1>
        <p className="my-5 max-w-md">Choose a design and we stitch it to your measurements. We also teach tailoring.</p>
        <Link to="/designs" className="mr-3 inline-block rounded bg-brand px-6 py-3 text-on-brand">View designs</Link>
        <Link to="/stitching" className="inline-block rounded border border-brand px-6 py-3 text-brand">Book stitching</Link>
      </section>
      <h2 className="mt-14 font-serif text-2xl">Popular designs</h2>
      <DesignGrid items={designs.slice(0, 4)} />
      <h2 className="mt-14 mb-5 font-serif text-2xl">How stitching works</h2>
      <ol className="grid gap-6 md:grid-cols-3">
        {steps.map(([title, text], i) => (
          <li key={title} className="border-t-2 border-brand pt-3"><b>{i + 1}. {title}</b><p>{text}</p></li>
        ))}
      </ol>
    </>
  );
}
