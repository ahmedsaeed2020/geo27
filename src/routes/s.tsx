import { createFileRoute } from "@tanstack/react-router";
import { loadPublished } from "@/lib/cms-query";
import { geoHead } from "@/content/geointime-seo";
import GeoLandingV3 from "@/components/geointime/v3/GeoLandingV3";
export const Route = createFileRoute("/s")({
  loader: ({ context, location }) => loadPublished(context.queryClient, location),
  head: () => {
    const h = geoHead("ar");
    return {
      ...h,
      meta: [...(h.meta ?? []), { name: "robots", content: "noindex, follow" }],
      links: [
        ...(h.links ?? []),
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@900&display=swap",
        },
      ],
    };
  },
  component: GeoLandingV3,
});
