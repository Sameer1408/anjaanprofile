import { useEffect } from "react";

// Component for Create React App / React Router pages.
// Use once per page to give each route a unique title, description and canonical.
// No additional npm package is required.

const SITE_ORIGIN = "https://anjaanvivek.com";
const DEFAULT_TITLE = "Anjaan Vivek | Contemporary Artist & Pictorial Biography";
const DEFAULT_DESCRIPTION =
  "Explore original paintings by contemporary Indian artist Anjaan Vivek, creator of Pictorial Biography in a Single Frame and The World Frames series.";
const DEFAULT_IMAGE =
  "https://res.cloudinary.com/wbwvb4sk/image/upload/v1786278466/elon1.jpg";

function setMeta(attribute, key, content) {
  let node = Array.from(document.head.querySelectorAll("meta")).find(
    (item) => item.getAttribute(attribute) === key
  );
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attribute, key);
    document.head.appendChild(node);
  }
  node.setAttribute("content", content);
}

function setCanonical(url) {
  let node = document.head.querySelector('link[rel="canonical"]');
  if (!node) {
    node = document.createElement("link");
    node.setAttribute("rel", "canonical");
    document.head.appendChild(node);
  }
  node.setAttribute("href", url);
}

/**
 * Usage:
 *  <SEO title="..." description="..." path="/your-real-path" image="https://..." />
 *
 * `path` should be the actual route (including leading /).
 * When omitted it uses window.location.pathname. Query strings and hashes
 * are deliberately excluded from canonical URLs.
 * `structuredData` is an optional schema.org JSON-LD object for the page.
 */
export default function SEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  imageAlt = "Original artwork by Anjaan Vivek",
  path,
  type = "website",
  noindex = false,
  structuredData,
}) {
  // JSON stringify is only used to keep the effect dependencies stable for
  // a schema object assembled during render.
  const schemaString = structuredData ? JSON.stringify(structuredData) : "";

  useEffect(() => {
    const pathname = path || window.location.pathname || "/";
    const canonical = new URL(pathname, SITE_ORIGIN).href;

    document.title = title;
    setCanonical(canonical);
    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, follow" : "index, follow, max-image-preview:large");
    setMeta("property", "og:type", type);
    setMeta("property", "og:url", canonical);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:image", image);
    setMeta("property", "og:image:alt", imageAlt);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);
    setMeta("name", "twitter:image:alt", imageAlt);

    const schemaId = "page-specific-structured-data";
    let jsonLd = document.getElementById(schemaId);
    if (schemaString) {
      if (!jsonLd) {
        jsonLd = document.createElement("script");
        jsonLd.type = "application/ld+json";
        jsonLd.id = schemaId;
        document.head.appendChild(jsonLd);
      }
      jsonLd.textContent = schemaString;
    } else if (jsonLd) {
      jsonLd.remove();
    }
  }, [title, description, image, imageAlt, path, type, noindex, schemaString]);

  return null;
}
