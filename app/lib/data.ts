// Sample data. Replaced by Supabase in phase 3.
export const designs = [
  { id: "princess-blouse", name: "Princess cut blouse", category: "Blouses", color: "#7d4a58" },
  { id: "boat-neck-blouse", name: "Boat neck blouse", category: "Blouses", color: "#72607c" },
  { id: "aari-blouse", name: "Bridal aari blouse", category: "Bridal", color: "#8c3f45" },
  { id: "bridal-lehenga", name: "Bridal lehenga", category: "Bridal", color: "#9a7b58" },
  { id: "anarkali", name: "Anarkali set", category: "Salwar sets", color: "#5f7672" },
  { id: "straight-kurti", name: "Straight cut kurti", category: "Kurtis", color: "#56657f" },
];
export type Design = (typeof designs)[number];
export const courses = [
  ["Basic tailoring", "2 months"],
  ["Blouse designing", "1 month"],
  ["Aari embroidery", "6 weeks"],
];
