import { loadPublished } from "@/lib/cms-query";
import { geoHead } from "@/content/geointime-seo";
import { createFileRoute } from "@tanstack/react-router";
import GeoLanding from "@/components/geointime/GeoLanding";
export const Route = createFileRoute("/old")({
  loader: ({ context, location }) => loadPublished(context.queryClient, location),
  head: () => {
    const h = geoHead("ar");
    return { ...h, meta: [...(h.meta ?? []), { name: "robots", content: "noindex" }] };
  },
  component: GeoLanding,
});
