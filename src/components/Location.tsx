import { PortableText } from "@portabletext/react";
import { LOCATION_LABELS, LOCATION_TEXT_TITLE, MAP_SEARCH_WITH_NAME, MAP_TYPE, MAP_ZOOM, SECTION_TITLES } from "@/config/site";
import { useLocation, useSupportText } from "@/hooks/useHomeSections";

// Letra que o Google usa para cada tipo de mapa.
const MAP_TYPE_CODE = { mapa: "m", satelite: "k", hibrido: "h" } as const;

// Mapa incorporado do Google, montado a partir do endereço cadastrado (não precisa de chave de API).
function mapEmbedUrl(search: string) {
  const params = new URLSearchParams({
    q: search,
    t: MAP_TYPE_CODE[MAP_TYPE],
    z: String(MAP_ZOOM),
    hl: "pt-BR",
    output: "embed",
  });
  return `https://www.google.com/maps?${params.toString()}`;
}

// Seção 4: Localização e Estacionamento (texto do Banco de Recursos + mapa da Empresa / Studio).
export function Location() {
  const { text } = useSupportText(LOCATION_TEXT_TITLE);
  const { location } = useLocation();
  const hasText = Array.isArray(text) ? text.length > 0 : !!text;

  const addressParts = [location?.address, location?.cityStateZip]
    .map((part) => part?.trim())
    .filter((part): part is string => !!part);
  const name = location?.legalName?.trim();
  const search = addressParts.length > 0
    ? [...(MAP_SEARCH_WITH_NAME && name ? [name] : []), ...addressParts].join(", ")
    : null;
  const mapsLink = location?.googleMapsUrl?.trim()
    || (search ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(search)}` : null);
  const hasContent = hasText || !!search;

  return <section id="localizacao" className="page-section location" data-empty={!hasContent}>
    {hasContent && <div className={`page-container location-layout${search ? "" : " location-no-map"}`}>
      <h2 className="section-title location-title">{SECTION_TITLES.location}</h2>
      {hasText && text && <div className="location-text rich-text"><PortableText value={text} /></div>}
      {search && <div className="location-map">
        {/* O mapa só carrega quando a pessoa se aproxima da seção. */}
        <iframe src={mapEmbedUrl(search)} title={LOCATION_LABELS.mapTitle} loading="lazy"
          referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>}
      {mapsLink && <a className="text-link location-link" href={mapsLink} target="_blank" rel="noopener noreferrer">
        {LOCATION_LABELS.openMaps}
      </a>}
    </div>}
  </section>;
}
