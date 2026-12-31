import { courses } from "../../lib/data";

export default function Academy() {
  return (
    <>
      <h1 className="mb-4 font-serif text-3xl">Tailoring Academy</h1>
      <ul className="max-w-xl">
        {courses.map(([name, duration]) => (
          <li key={name} className="flex justify-between border-b py-3"><b>{name}</b><span>{duration}</span></li>
        ))}
      </ul>
    </>
  );
}
