import { profile } from "@/lib/data";

export function JsonLd() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: "Zian Wang",
    url: "https://lewiswang.com.au",
    email: `mailto:${profile.email}`,
    jobTitle: profile.role,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Melbourne",
      addressCountry: "AU",
    },
    sameAs: [profile.github, profile.linkedin, profile.instagram],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
    />
  );
}
