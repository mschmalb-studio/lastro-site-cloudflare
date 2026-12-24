import { useEffect, useRef, useState, type PointerEvent } from "react";
import { PortableText } from "@portabletext/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ARTIST_LABELS, budgetMessage } from "@/config/site";
import type { Artist, GalleryImage } from "@/hooks/useHomeSections";
import { imagePosition, imageSrc } from "@/lib/image";
import { whatsappMessageHref } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";

// Larguras máximas pedidas ao Sanity: miniatura da galeria e foto ampliada.
const THUMB_WIDTH = 600;
const FULL_WIDTH = 2000;

// Abre um <dialog> como janela modal: o navegador cuida de prender o foco,
// de deixar o resto da página inativo e de fechar com a tecla Esc.
function useModalDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return ref;
}

// ---------- Foto ampliada (estilo Instagram) ----------
function Lightbox({ images, index, onChange, onClose }: {
  images: GalleryImage[];
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const ref = useModalDialog(index !== null);
  const startX = useRef<number | null>(null);
  const total = images.length;
  const current = index !== null ? images[index] : null;
  const src = current ? imageSrc(current, FULL_WIDTH) : null;
  const go = (step: number) => { if (index !== null) onChange((index + step + total) % total); };

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // Deslizar o dedo para os lados troca de foto.
  const onPointerDown = (event: PointerEvent) => { startX.current = event.clientX; };
  const onPointerUp = (event: PointerEvent) => {
    if (startX.current === null) return;
    const distance = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(distance) > 50) go(distance < 0 ? 1 : -1);
  };

  return <dialog ref={ref} className="lightbox" aria-label="Foto ampliada"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    {current && src && <div className="lightbox-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <img src={src} alt={current.alt ?? ""} draggable={false} />
    </div>}
    <button type="button" className="lightbox-close" aria-label="Fechar foto" onClick={onClose}>
      <X size={28} aria-hidden="true" />
    </button>
    {total > 1 && <>
      <button type="button" className="lightbox-nav lightbox-prev" aria-label="Foto anterior" onClick={() => go(-1)}>
        <ChevronLeft size={32} aria-hidden="true" />
      </button>
      <button type="button" className="lightbox-nav lightbox-next" aria-label="Próxima foto" onClick={() => go(1)}>
        <ChevronRight size={32} aria-hidden="true" />
      </button>
    </>}
    {index !== null && total > 1 && <p className="lightbox-counter" aria-live="polite">{index + 1} / {total}</p>}
  </dialog>;
}

// ---------- Janela "Saiba mais" ----------
export function ArtistModal({ artist, onClose }: { artist: Artist | null; onClose: () => void }) {
  const ref = useModalDialog(artist !== null);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);

  // Ao trocar de tatuador (ou fechar), a foto ampliada é fechada.
  useEffect(() => { setPhotoIndex(null); }, [artist?._id]);

  const name = artist?.name?.trim() || null;
  const firstName = name?.split(/\s+/)[0] ?? "";
  const bio = artist?.bio ?? null;
  const hasBio = Array.isArray(bio) ? bio.length > 0 : !!bio;
  const gallery = (artist?.portfolioGallery ?? []).filter((image) => !!image?.url);
  const budgetHref = artist?.whatsapp ? whatsappMessageHref(artist.whatsapp.trim(), budgetMessage(firstName)) : null;
  const instagram = artist?.instagram?.trim() || null;

  return <dialog ref={ref} className="artist-modal" aria-labelledby="artist-modal-title"
    onCancel={(event) => {
      event.preventDefault();
      // Com a foto ampliada aberta, a tecla Esc fecha só a foto.
      if (photoIndex === null) onClose();
    }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    {artist && <div className="artist-modal-panel">
      <button type="button" className="artist-modal-close" aria-label="Fechar" onClick={onClose}>
        <X size={28} aria-hidden="true" />
      </button>

      {name && <h2 id="artist-modal-title" className="artist-modal-name">{name}</h2>}
      {hasBio && bio && <div className="artist-modal-bio rich-text"><PortableText value={bio} /></div>}

      {gallery.length > 0 && <div className="artist-modal-gallery">
        <h3 className="artist-modal-label">{ARTIST_LABELS.gallery}</h3>
        <ul className="gallery-grid">
          {gallery.map((image, index) => {
            const src = imageSrc(image, THUMB_WIDTH);
            return src && <li key={image._key ?? index}>
              <button type="button" className="gallery-thumb" onClick={() => setPhotoIndex(index)}
                aria-label={`Ampliar foto ${index + 1} de ${gallery.length}`}>
                <img src={src} alt={image.alt ?? ""} loading="lazy" decoding="async"
                  style={{ objectPosition: imagePosition(image) }} />
              </button>
            </li>;
          })}
        </ul>
      </div>}

      {(budgetHref || instagram) && <div className="artist-modal-actions">
        {budgetHref && <a className="button button-primary" href={budgetHref} target="_blank" rel="noopener noreferrer"
          data-umami-event="Peça um orçamento" data-umami-event-tatuador={name ?? undefined}>
          <WhatsAppIcon className="button-icon" />{ARTIST_LABELS.budget}
        </a>}
        {instagram && <a className="button button-outline" href={instagram} target="_blank" rel="noopener noreferrer"
          data-umami-event="Instagram do tatuador" data-umami-event-tatuador={name ?? undefined}>
          <InstagramIcon className="button-icon" />{ARTIST_LABELS.instagram}
        </a>}
      </div>}
    </div>}

    <Lightbox images={gallery} index={photoIndex} onChange={setPhotoIndex} onClose={() => setPhotoIndex(null)} />
  </dialog>;
}
