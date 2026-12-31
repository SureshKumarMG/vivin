import { NavLink, Outlet } from "react-router";

const links = [["/", "Home"], ["/designs", "Designs"], ["/stitching", "Stitching"], ["/academy", "Academy"], ["/contact", "Contact"]];

export default function Layout() {
  return (
    <>
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-6 border-b bg-white px-[5vw] py-4 dark:bg-neutral-950">
        <span className="mr-auto font-serif text-2xl text-brand">Vivin Fashion</span>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "border-b-2 border-brand" : "")}>{label}</NavLink>
        ))}
      </header>
      <main className="min-h-[70vh] px-[5vw] py-10"><Outlet /></main>
      <footer className="border-t px-[5vw] py-8 text-center">Vivin Fashion: Boutique, designer stitching and Tailoring Academy</footer>
    </>
  );
}
