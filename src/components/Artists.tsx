import { ARTIST_LABELS, SECTION_TITLES } from "@/config/site";
import { useArtists, type Artist } from "@/hooks/useHomeSections";
import { imagePosition, imageSrc } from "@/lib/image";

// Largura máxima pedida ao Sanity para a foto do cartão (o dobro da exibida, para telas nítidas).
const CARD_IMAGE_WIDTH = 1000;

function ArtistCard({ artist }: { artist: Artist }) {
  const photo = artist.profileImage;
  const src = photo ? imageSrc(photo, CARD_IMAGE_WIDTH) : null;
  const styles = (artist.specialties ?? []).filter((style) => !!style?.trim());
  const name = artist.name?.trim() || null;

  return <article className="artist-card">
    {name && <h3 className="artist-name">{name}</h3>}
    <div className="artist-photo">
      {photo && src && <img src={src} alt={photo.alt ?? ""} loading="lazy" decoding="async"
        style={{ objectPosition: imagePosition(photo) }} />}
    </div>
    {styles.length > 0 && <ul className="artist-tags" aria-label={ARTIST_LABELS.styles}>
      {styles.map((style) => <li key={style}>{style}</li>)}
    </ul>}
    {/* A janela "Saiba mais" (bio, galeria e botões) entra na próxima etapa. */}
    <button type="button" className="artist-more">{ARTIST_LABELS.more}</button>
  </article>;
}

// Seção 2: tatuadores (schema Pessoas / Colaboradores), em ordem alfabética.
export function Artists() {
  const { artists } = useArtists();
  const visible = artists.filter((artist) => !!artist.name?.trim());

  return <section id="tatuadores" className="page-section artists" data-empty={visible.length === 0}>
    {visible.length > 0 && <div className="page-container">
      <h2 className="section-title">{SECTION_TITLES.artists}</h2>
      <div className="artists-grid">
        {visible.map((artist) => <ArtistCard key={artist._id} artist={artist} />)}
      </div>
    </div>}
  </section>;
}
