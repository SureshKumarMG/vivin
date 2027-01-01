import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/public/layout.tsx", [
    index("routes/public/home.tsx"),
    route("designs", "routes/public/designs.tsx"),
    route("designs/:id", "routes/public/design.tsx"),
    route("stitching", "routes/public/stitching.tsx"),
    route("academy", "routes/public/academy.tsx"),
    route("contact", "routes/public/contact.tsx"),
  ]),
    route("admin", "routes/admin/layout.tsx", [
    index("routes/admin/designs.tsx"),
    route("bookings", "routes/admin/bookings.tsx"),
    route("settings", "routes/admin/settings.tsx"),
  ]),
] satisfies RouteConfig;
