import type { MetadataRoute } from "next";
export default (): MetadataRoute.Manifest => ({
  name: "Rondo", short_name: "Rondo", start_url: "/", display: "standalone", background_color: "#0e221b", theme_color: "#0e221b",
  icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
});
