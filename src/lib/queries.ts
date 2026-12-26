// Imagem do Banco de Recursos usada como favicon (título definido em config/site.ts).
export const FAVICON_ASSET_QUERY = `*[_type == "supportAsset" && assetType == "image" && title == $title][0].imageAsset.asset->url`;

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

// ---- Seções da página inicial ----
// As imagens trazem também o recorte (crop), o ponto de foco (hotspot) e o tamanho
// original, para o site respeitar o enquadramento definido no painel.
export const SUPPORT_TEXT_QUERY = `*[_type == "supportAsset" && assetType == "text" && title == $title][0]{
  title,
  textContent
}`;

export const ARTISTS_QUERY = `*[_type == "person"] | order(name asc){
  _id,
  name,
  "slug": slug.current,
  role,
  location,
  specialties,
  bio,
  profileImage{ "url": asset->url, alt, hotspot, crop, "dimensions": asset->metadata.dimensions{ width, height } },
  portfolioGallery[]{ _key, "url": asset->url, alt, hotspot, crop, "dimensions": asset->metadata.dimensions{ width, height } },
  instagram,
  whatsapp
}`;

export const ABOUT_QUERY = `*[_type == "companySettings"][0]{
  aboutText,
  environmentImage{ "url": asset->url, alt, hotspot, crop, "dimensions": asset->metadata.dimensions{ width, height } }
}`;

// Fotos do mosaico do "Sobre": imagens do Banco de Recursos cujo título começa
// com o prefixo do site.ts (ex.: "Mosaico Studio 01", "Mosaico Studio 02"...),
// na ordem dos títulos.
export const MOSAIC_QUERY = `*[_type == "supportAsset" && assetType == "image" && title match $prefix && defined(imageAsset.asset)] | order(title asc){
  "_key": _id,
  "url": imageAsset.asset->url,
  "alt": imageAsset.alt,
  "hotspot": imageAsset.hotspot,
  "crop": imageAsset.crop,
  "dimensions": imageAsset.asset->metadata.dimensions{ width, height }
}`;

export const LOCATION_QUERY = `*[_type == "companySettings"][0]{
  legalName,
  address,
  cityStateZip,
  googleMapsUrl
}`;

export const REVIEWS_QUERY = `*[_type == "companySettings"][0]{
  googleMapsUrl,
  googleReviewsLink
}`;

export const FAQ_QUERY = `*[_type == "faq"] | order(orderRank){
  _id,
  question,
  answer
}`;

// ---- SEO ----
// Textos e imagem do Banco de Recursos (pelo título exato) + dados da Empresa / Studio.
export const SEO_QUERY = `{
  "title": *[_type == "supportAsset" && assetType == "text" && title == $seoTitle][0].textContent,
  "description": *[_type == "supportAsset" && assetType == "text" && title == $seoDescription][0].textContent,
  "shareImage": *[_type == "supportAsset" && assetType == "image" && title == $shareImage][0].imageAsset.asset->url,
  "heroImage": *[_type == "homeSettings"][0].heroImage.asset->url,
  "logo": *[_type == "brandSettings"][0].logoMain.asset->url,
  "company": *[_type == "companySettings"][0]{
    legalName,
    tagline,
    address,
    cityStateZip,
    googleMapsUrl,
    generalEmail,
    generalPhone,
    instagram
  }
}`;
