export const BRAND_QUERY = `*[_type == "brandSettings"][0]{
     logoMain{ "url": asset->url, alt },
     logoSecondary{ "url": asset->url, alt },
     iconMain{ "url": asset->url, alt },
     iconSecondary{ "url": asset->url, alt },
     "favicon": favicon.asset->url,
     "colorPrimary": colorPrimary.hex,
     "colorSecondary": colorSecondary.hex,
     "colorAccent": colorAccent.hex,
     fontHeading,
     fontSubheading,
     fontBody
   }`