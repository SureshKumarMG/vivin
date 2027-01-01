import { useLoaderData } from "react-router";
import { supabase } from "../../lib/supabase/client";

export async function loader() {
  const { data, error } = await supabase.from("courses").select("id, name, duration").eq("is_active", true).order("id");
  if (error) throw new Error(error.message);
  return { courses: data };
}

export default function Academy() {
  const { courses } = useLoaderData<typeof loader>();
  return (
    <>
      <h1 className="mb-4 font-serif text-3xl">Tailoring Academy</h1>
      <ul className="max-w-xl">
        {courses.map((c) => (
          <li key={c.id} className="flex justify-between border-b py-3"><b>{c.name}</b><span>{c.duration}</span></li>
        ))}
      </ul>
    </>
  );
}
