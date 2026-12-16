import { queryOptions, useQuery } from "@tanstack/react-query";
import { sanityClient } from "@/lib/sanity";
import { ABOUT_QUERY, ARTISTS_QUERY, SUPPORT_TEXT_QUERY } from "@/lib/queries";
import { SUPPORT_TEXT_TITLE } from "@/config/site";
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

const supportTextQueryOptions = queryOptions({
  queryKey: ["supportText", SUPPORT_TEXT_TITLE],
  queryFn: () => safeFetch<SupportText | null>(SUPPORT_TEXT_QUERY, { title: SUPPORT_TEXT_TITLE }, null),
  staleTime: 60_000,
});

const artistsQueryOptions = queryOptions({
  queryKey: ["artists"],
  queryFn: () => safeFetch<Artist[]>(ARTISTS_QUERY, {}, []),
  staleTime: 60_000,
});

const aboutQueryOptions = queryOptions({
  queryKey: ["about"],
  queryFn: () => safeFetch<About | null>(ABOUT_QUERY, {}, null),
  staleTime: 60_000,
});

// As seções não travam a página: enquanto os dados chegam, ficam vazias.
export function useSupportText() {
  const query = useQuery(supportTextQueryOptions);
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
