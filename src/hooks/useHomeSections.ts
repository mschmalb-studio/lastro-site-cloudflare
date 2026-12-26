import { queryOptions, useQuery } from "@tanstack/react-query";
import { sanityClient } from "@/lib/sanity";
import { ABOUT_QUERY, ARTISTS_QUERY, FAQ_QUERY, LOCATION_QUERY, MOSAIC_QUERY, REVIEWS_QUERY, SEO_QUERY, SUPPORT_TEXT_QUERY } from "@/lib/queries";
import { ABOUT_MOSAIC_PREFIX, SEO_DESCRIPTION_TEXT_TITLE, SEO_SHARE_IMAGE_TITLE, SEO_TITLE_TEXT_TITLE, SUPPORT_TEXT_TITLE } from "@/config/site";
import type { SanityImage } from "@/lib/image";
import type { RichText } from "@/hooks/useFooter";

export type SupportText = {
  title: string | null;
  textContent: RichText | null;
};

export type GalleryImage = SanityImage & { _key: string };

export type Artist = {
  _id: string;
  name: string | null;
  slug: string | null;
  role: string | null;
  location: string | null;
  specialties: string[] | null;
  bio: RichText | null;
  profileImage: SanityImage | null;
  portfolioGallery: GalleryImage[] | null;
  instagram: string | null;
  whatsapp: string | null;
};

export type StudioLocation = {
  legalName: string | null;
  address: string | null;
  cityStateZip: string | null;
  googleMapsUrl: string | null;
};

export type ReviewsLinks = {
  googleMapsUrl: string | null;
  googleReviewsLink: string | null;
};

export type FaqItem = {
  _id: string;
  question: string | null;
  answer: RichText | null;
};

export type About = {
  aboutText: RichText | null;
  environmentImage: SanityImage | null;
};

// Cada busca falha sozinha: se uma der erro, as outras seções continuam aparecendo.
async function safeFetch<T>(query: string, params: Record<string, string>, fallback: T): Promise<T> {
  try {
    return (await sanityClient.fetch<T>(query, params, { timeout: 10000 })) ?? fallback;
  } catch {
    return fallback;
  }
}

// Textos do Banco de Recursos, buscados pelo título exato.
export const supportTextQueryOptions = (title: string) => queryOptions({
  queryKey: ["supportText", title],
  queryFn: () => safeFetch<SupportText | null>(SUPPORT_TEXT_QUERY, { title }, null),
  staleTime: 60_000,
});

export const artistsQueryOptions = queryOptions({
  queryKey: ["artists"],
  queryFn: () => safeFetch<Artist[]>(ARTISTS_QUERY, {}, []),
  staleTime: 60_000,
});

export const locationQueryOptions = queryOptions({
  queryKey: ["location"],
  queryFn: () => safeFetch<StudioLocation | null>(LOCATION_QUERY, {}, null),
  staleTime: 60_000,
});

export const reviewsQueryOptions = queryOptions({
  queryKey: ["reviewsLinks"],
  queryFn: () => safeFetch<ReviewsLinks | null>(REVIEWS_QUERY, {}, null),
  staleTime: 60_000,
});

// Perguntas na ordem definida no painel (arrastar e soltar).
export const faqQueryOptions = queryOptions({
  queryKey: ["faq"],
  queryFn: () => safeFetch<FaqItem[]>(FAQ_QUERY, {}, []),
  staleTime: 60_000,
});

export const aboutQueryOptions = queryOptions({
  queryKey: ["about"],
  queryFn: () => safeFetch<About | null>(ABOUT_QUERY, {}, null),
  staleTime: 60_000,
});

export const mosaicQueryOptions = queryOptions({
  queryKey: ["aboutMosaic", ABOUT_MOSAIC_PREFIX],
  queryFn: () => safeFetch<GalleryImage[]>(MOSAIC_QUERY, { prefix: `${ABOUT_MOSAIC_PREFIX}*` }, []),
  staleTime: 60_000,
});

export function useAboutMosaic() {
  const query = useQuery(mosaicQueryOptions);
  return { images: (query.data ?? []).filter((image) => !!image?.url), isLoading: query.isPending };
}

// As seções não travam a página: enquanto os dados chegam, ficam vazias.
export function useSupportText(title: string = SUPPORT_TEXT_TITLE) {
  const query = useQuery(supportTextQueryOptions(title));
  return { text: query.data?.textContent ?? null, isLoading: query.isPending };
}

export function useArtists() {
  const query = useQuery(artistsQueryOptions);
  return { artists: query.data ?? [], isLoading: query.isPending };
}

export function useAbout() {
  const query = useQuery(aboutQueryOptions);
  return { about: query.data ?? null, isLoading: query.isPending };
}

export function useLocation() {
  const query = useQuery(locationQueryOptions);
  return { location: query.data ?? null, isLoading: query.isPending };
}

export function useReviewsLinks() {
  const query = useQuery(reviewsQueryOptions);
  return { links: query.data ?? null, isLoading: query.isPending };
}

export function useFaq() {
  const query = useQuery(faqQueryOptions);
  return { items: query.data ?? [], isLoading: query.isPending };
}

// ---- SEO: título, descrição, imagem de compartilhamento e ficha do studio ----
export type SeoData = {
  title: RichText | null;
  description: RichText | null;
  shareImage: string | null;
  heroImage: string | null;
  logo: string | null;
  company: {
    legalName: string | null;
    tagline: string | null;
    address: string | null;
    cityStateZip: string | null;
    googleMapsUrl: string | null;
    generalEmail: string | null;
    generalPhone: string | null;
    instagram: string | null;
  } | null;
};

export const seoQueryOptions = queryOptions({
  queryKey: ["seo"],
  queryFn: () => safeFetch<SeoData | null>(SEO_QUERY, {
    seoTitle: SEO_TITLE_TEXT_TITLE,
    seoDescription: SEO_DESCRIPTION_TEXT_TITLE,
    shareImage: SEO_SHARE_IMAGE_TITLE,
  }, null),
  staleTime: 60_000,
});
