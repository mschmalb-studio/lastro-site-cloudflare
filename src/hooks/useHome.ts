import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { sanityClient } from "@/lib/sanity";
import { HOME_QUERY } from "@/lib/queries";
import type { BrandImage } from "@/lib/brand";

export type HomeSettings = {
  titleLine1: string | null;
  titleLine2: string | null;
  subtitleLine1: string | null;
  subtitleLine2: string | null;
  heroImage: BrandImage | null;
  heroVideoUrl: string | null;
  heroVideoFile: string | null;
  ambientAudioUrl: string | null;
  ctaPrimaryText: string | null;
  ctaPrimaryLink: string | null;
  ctaSecondaryText: string | null;
  ctaSecondaryLink: string | null;
};

export const HOME_ERROR = "Não foi possível carregar o conteúdo do Sanity.";

export const homeQueryOptions = queryOptions({
  queryKey: ["homeSettings"],
  queryFn: async () => {
    // Uma falha de conteúdo não interrompe o Header nem a página.
    try {
      const data = await sanityClient.fetch<HomeSettings | null>(HOME_QUERY, {}, { timeout: 10000 });
      return { data, error: null };
    } catch {
      return { data: null, error: HOME_ERROR };
    }
  },
  staleTime: 60_000,
});

export function useHome() {
  const query = useSuspenseQuery(homeQueryOptions);
  return { home: query.data.data, error: query.data.error };
}
