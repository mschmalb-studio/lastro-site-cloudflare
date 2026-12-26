import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { sanityClient } from "@/lib/sanity";
import { BRAND_QUERY, FAVICON_ASSET_QUERY } from "@/lib/queries";
import { APPLE_TOUCH_ICON_ASSET_TITLE, FAVICON_ASSET_TITLE } from "@/config/site";
import { resolveBrand, type BrandSettings } from "@/lib/brand";

export const BRAND_ERROR = "Não foi possível conectar ao Sanity. Os valores padrão estão em uso.";

export const brandQueryOptions = queryOptions({
  queryKey: ["brandSettings"],
  queryFn: async () => {
    // Falha recuperável: não aciona o erro global nem interrompe o app.
    try {
      const [data, faviconAsset] = await Promise.all([
        sanityClient.fetch<BrandSettings | null>(BRAND_QUERY, {}, { timeout: 10000 }),
        // Favicon opcional vindo do Banco de Recursos (vale mais que o da marca).
        FAVICON_ASSET_TITLE
          ? sanityClient.fetch<unknown>(FAVICON_ASSET_QUERY, { title: FAVICON_ASSET_TITLE }, { timeout: 10000 }).catch(() => null)
          : Promise.resolve(null),
      ]);
      if (data && typeof faviconAsset === "string" && faviconAsset) {
        return { data: { ...data, favicon: faviconAsset }, error: null };
      }
      return { data, error: null };
    } catch {
      return { data: null, error: BRAND_ERROR };
    }
  },
  staleTime: 60_000,
});

// Ícone da tela inicial do iPhone (Banco de Recursos). Falha em silêncio.
export const appleTouchIconQueryOptions = queryOptions({
  queryKey: ["appleTouchIcon", APPLE_TOUCH_ICON_ASSET_TITLE],
  queryFn: async () => {
    if (!APPLE_TOUCH_ICON_ASSET_TITLE) return null;
    try {
      const url = await sanityClient.fetch<unknown>(FAVICON_ASSET_QUERY, { title: APPLE_TOUCH_ICON_ASSET_TITLE }, { timeout: 10000 });
      return typeof url === "string" && url ? url : null;
    } catch {
      return null;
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