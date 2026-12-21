import { pages, site } from "@/lib/content";
export default function sitemap() {
  return ["/", ...Object.keys(pages)]
    .filter(
      (path) => !["/checkout", "/bag", "/wishlist", "/search"].includes(path),
    )
    .map((path) => ({ url: site + path }));
}
