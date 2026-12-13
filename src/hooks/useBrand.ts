import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { sanityClient } from "@/lib/sanity";
import { BRAND_QUERY } from "@/lib/queries";
import { resolveBrand, type BrandSettings } from "@/lib/brand";

export const BRAND_ERROR = "Não foi possível conectar ao Sanity. Os valores padrão estão em uso.";

export const brandQueryOptions = queryOptions({
  queryKey: ["brandSettings"],
  queryFn: async () => {
    // Falha recuperável: não aciona o erro global nem interrompe o app.
    try {
      const data = await sanityClient.fetch<BrandSettings | null>(BRAND_QUERY, {}, { timeout: 10000 });
      return { data, error: null };
    } catch {
      return { data: null, error: BRAND_ERROR };
    }
  },
  staleTime: 60_000,
});

export function useBrand() {
  const query = useSuspenseQuery(brandQueryOptions);
  return {
    brand: resolveBrand(query.data.data),
    error: query.data.error,
    isLoading: query.isFetching,
    isMissing: !query.data.data && !query.data.error,
  };
}