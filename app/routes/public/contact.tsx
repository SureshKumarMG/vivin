import { useLoaderData } from "react-router";
import { supabase } from "../../lib/supabase/client";

export async function loader() {
  const { data, error } = await supabase.from("site_settings").select("address, phone, whatsapp, hours").single();
  if (error) throw new Error(error.message);
  return { shop: data };
}

export default function Contact() {
  const { shop } = useLoaderData<typeof loader>();
  return (
    <div className="grid gap-3">
      <h1 className="font-serif text-3xl">Contact us</h1>
      {shop.address && <p className="whitespace-pre-line">{shop.address}</p>}
      {shop.phone && <p>Phone: <a className="underline" href={`tel:${shop.phone}`}>{shop.phone}</a></p>}
      {shop.whatsapp && <p><a className="underline" href={`https://wa.me/91${shop.whatsapp}`}>Message us on WhatsApp</a></p>}
      {shop.hours && <p>Hours: {shop.hours}</p>}
    </div>
  );
}
