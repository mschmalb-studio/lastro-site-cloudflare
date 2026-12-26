import { useEffect, useState, type CSSProperties } from "react";
import { PortableText } from "@portabletext/react";
import { LOCATION_DISPLAY, LOCATION_LABELS, LOCATION_TEXT_TITLE, MAP_SEARCH_WITH_NAME, MAP_TYPE, MAP_ZOOM, SECTION_LABELS, SECTION_TITLES } from "@/config/site";
import { useLocation, useSupportText } from "@/hooks/useHomeSections";

// Letra que o Google usa para cada tipo de mapa.
const MAP_TYPE_CODE = { mapa: "m", satelite: "k", hibrido: "h" } as const;

// Mapa incorporado do Google, montado a partir do endereço cadastrado (não precisa de chave de API).
function mapEmbedUrl(search: string, zoom: number) {
  const params = new URLSearchParams({
    q: search,
    t: MAP_TYPE_CODE[MAP_TYPE],
    z: String(zoom),
    hl: "pt-BR",
    output: "embed",
  });
  return `https://www.google.com/maps?${params.toString()}`;
}

// Escolhe o zoom do mapa conforme a largura da tela (celular ou computador).
function useMapZoom() {
  const [zoom, setZoom] = useState<number | null>(null);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setZoom(media.matches ? MAP_ZOOM.desktop : MAP_ZOOM.mobile);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return zoom;
}

// Acima de 1440px o site cresce junto com a tela; o mapa do Google não, então
// ele é ampliado na mesma proporção (1 = tamanho normal).
const LAYOUT_BASE_WIDTH = 1440;
function useMapScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => setScale(Math.max(1, window.innerWidth / LAYOUT_BASE_WIDTH));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return scale;
}

// Seção 4: Localização e Estacionamento (texto do Banco de Recursos + mapa da Empresa / Studio).
export function Location() {
  const { text } = useSupportText(LOCATION_TEXT_TITLE);
  const { location } = useLocation();
  const zoom = useMapZoom();
  const mapScale = useMapScale();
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
    {hasContent && <>
      {SECTION_LABELS.location && <div className="section-heading"><p className="section-label">{SECTION_LABELS.location}</p></div>}
      <h2 className="location-display" aria-label={SECTION_TITLES.location}>
        {LOCATION_DISPLAY.small && <span className="location-small" aria-hidden="true">{LOCATION_DISPLAY.small}</span>}
        {LOCATION_DISPLAY.big && <span className="location-big" aria-hidden="true">{LOCATION_DISPLAY.big}</span>}
      </h2>
      <div className={`location-body${search ? "" : " location-no-map"}`}>
        {search && <div className="location-map" style={{ "--map-scale": mapScale } as CSSProperties}>
          {/* O mapa só carrega quando a pessoa se aproxima da seção, já com o zoom do tamanho da tela. */}
          {zoom !== null && <iframe key={zoom} src={mapEmbedUrl(search, zoom)} title={LOCATION_LABELS.mapTitle} loading="lazy"
            referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
        </div>}
        <div className="location-info">
          {hasText && text && <div className="location-text rich-text"><PortableText value={text} /></div>}
          {addressParts.length > 0 && <p className="location-address">
            {addressParts.map((part, index) => <span key={index}>{index > 0 && <br />}{part}</span>)}
          </p>}
          {mapsLink && <a className="cta-button cta-accent" href={mapsLink} target="_blank" rel="noopener noreferrer">
            {LOCATION_LABELS.openMaps}
          </a>}
        </div>
      </div>
    </>}
  </section>;
}
