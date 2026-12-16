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

export const HOME_QUERY = `*[_type == "homeSettings"][0]{
  titleLine1,
  titleLine2,
  subtitleLine1,
  subtitleLine2,
  heroImage{ "url": asset->url, alt },
  heroVideoUrl,
  "heroVideoFile": heroVideoFile.asset->url,
  ambientAudioUrl,
  ctaPrimaryText,
  ctaPrimaryLink,
  ctaSecondaryText,
  ctaSecondaryLink
}`

// ---- Footer ----
export const FOOTER_COMPANY_QUERY = `*[_type == "companySettings"][0]{
  legalName,
  address,
  cityStateZip,
  googleMapsUrl,
  openingHours,
  generalEmail,
  generalPhone,
  instagram
}`;

export const FOOTER_PEOPLE_QUERY = `*[_type == "person" && defined(whatsapp)] | order(name asc){
  _id,
  name,
  whatsapp
}`;

export const FOOTER_VERBETE_QUERY = `*[_type == "supportAsset" && assetType == "text" && title == $title][0]{
  title,
  textContent
}`;
