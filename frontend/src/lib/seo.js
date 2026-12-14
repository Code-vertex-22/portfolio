import { useEffect } from "react";

function upsertMeta(attr, key, value) {
  if (!value) return;
  let node = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attr, key);
    document.head.appendChild(node);
  }
  node.setAttribute("content", value);
}

export function useSeo(profile, fallbackTitle) {
  useEffect(() => {
    if (!profile) {
      if (fallbackTitle) document.title = fallbackTitle;
      return;
    }
    const title = profile.meta_title || `${profile.full_name} — ${profile.role}`;
    const description =
      profile.meta_description || profile.tagline || profile.hero_intro || "Personal portfolio.";

    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    if (profile.photo_url) upsertMeta("property", "og:image", profile.photo_url);

    document.getElementById("person-jsonld")?.remove();
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "person-jsonld";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.full_name,
      jobTitle: profile.role,
      description,
      image: profile.photo_url || undefined,
      address: profile.location
        ? { "@type": "PostalAddress", addressLocality: profile.location }
        : undefined,
      email: profile.email || undefined,
      url: profile.website_url || undefined,
      sameAs: [profile.github_url, profile.linkedin_url, profile.twitter_url].filter(Boolean),
    });
    document.head.appendChild(script);
  }, [profile, fallbackTitle]);
}
