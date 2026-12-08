import { SITE_NAME, SITE_URL, DEFAULT_DESCRIPTION } from "./seo";
import { SOCIAL } from "./links";
import { BRAND } from "./brand";

// Site-wide structured data for Google: the Organization (logo, socials, support contact) and
// the WebSite it publishes. FAQ pages add their own FAQPage block (FAQSection).

export function siteJsonLd() {
  const org = `${SITE_URL}/#organization`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: SITE_NAME,
        legalName: "Dexponent Inc.",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}${BRAND.icon512}`, width: 512, height: 512 },
        description: DEFAULT_DESCRIPTION,
        sameAs: SOCIAL.filter((s) => s.label !== "Telegram").map((s) => s.href),
        contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", email: "support@dexponent.com", availableLanguage: ["English"] }],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: DEFAULT_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": org },
      },
    ],
  };
  // escape "<" so the JSON can't close the <script> early
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
