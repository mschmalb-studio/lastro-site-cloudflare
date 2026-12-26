import { useEffect, useRef, useState, type PointerEvent } from "react";
import { PortableText } from "@portabletext/react";
import { ARTIST_LABELS, budgetMessage } from "@/config/site";
import type { Artist, GalleryImage } from "@/hooks/useHomeSections";
import { imagePosition, imageSrc } from "@/lib/image";
import { whatsappMessageHref } from "@/lib/whatsapp";
import { splitName } from "@/lib/display";

// Larguras máximas pedidas ao Sanity: miniatura do mosaico e foto ampliada.
const THUMB_WIDTH = 900;
const FULL_WIDTH = 2000;

// Ícones no mesmo traço grosso da seta do hero.
function XIcon() {
  return <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="16" aria-hidden="true">
    <path d="M12 12 L88 88 M88 12 L12 88" />
  </svg>;
}
function Chevron({ direction }: { direction: "left" | "right" }) {
  return <svg viewBox="0 0 84 120" fill="none" stroke="currentColor" strokeWidth="20" aria-hidden="true">
    <path d={direction === "left" ? "M66 10 L14 60 L66 110" : "M18 10 L70 60 L18 110"} />
  </svg>;
}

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

// ---------- Foto ampliada ----------
export function Lightbox({ images, index, onChange, onClose, grayscale = false }: {
  images: GalleryImage[];
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
  grayscale?: boolean;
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

  // Contador com dois dígitos: "03 / 12".
  const pad = (value: number) => String(value).padStart(2, "0");

  return <dialog ref={ref} className={`lightbox${grayscale ? " lightbox-bw" : ""}`} aria-label="Foto ampliada"
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    {current && src && <div className="lightbox-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <img src={src} alt={current.alt ?? ""} draggable={false} />
    </div>}
    {index !== null && total > 1 && <p className="lightbox-counter" aria-live="polite">{pad(index + 1)} / {pad(total)}</p>}
    <button type="button" className="lightbox-close" aria-label="Fechar foto" onClick={onClose}><XIcon /></button>
    {total > 1 && <>
      <button type="button" className="lightbox-nav lightbox-prev" aria-label="Foto anterior" onClick={() => go(-1)}>
        <Chevron direction="left" />
      </button>
      <button type="button" className="lightbox-nav lightbox-next" aria-label="Próxima foto" onClick={() => go(1)}>
        <Chevron direction="right" />
      </button>
    </>}
  </dialog>;
}

// ---------- Janela "Saiba mais" ----------
export function ArtistModal({ artist, onClose }: { artist: Artist | null; onClose: () => void }) {
  const ref = useModalDialog(artist !== null);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);

  // Ao trocar de tatuador (ou fechar), a foto ampliada é fechada e a janela volta ao topo.
  useEffect(() => {
    setPhotoIndex(null);
    ref.current?.scrollTo({ top: 0 });
  }, [artist?._id, ref]);

  const name = artist?.name?.trim() || null;
  const { first, last } = splitName(name ?? "");
  const bio = artist?.bio ?? null;
  const hasBio = Array.isArray(bio) ? bio.length > 0 : !!bio;
  const styles = (artist?.specialties ?? []).filter((style) => !!style?.trim());
  const gallery = (artist?.portfolioGallery ?? []).filter((image) => !!image?.url);
  const budgetHref = artist?.whatsapp?.trim() ? whatsappMessageHref(artist.whatsapp.trim(), budgetMessage(first)) : null;
  const instagram = artist?.instagram?.trim() || null;

  return <dialog ref={ref} className="artist-modal" aria-labelledby="artist-modal-title"
    onCancel={(event) => {
      event.preventDefault();
      // Com a foto ampliada aberta, a tecla Esc fecha só a foto.
      if (photoIndex === null) onClose();
    }}>
    {artist && <div className="artist-modal-panel">
      <div className="artist-modal-top">
        <p className="section-label">{ARTIST_LABELS.modalTop}</p>
        <button type="button" className="modal-x" aria-label="Fechar" onClick={onClose}><XIcon /></button>
      </div>

      {name && <h2 id="artist-modal-title" className="artist-modal-name" aria-label={name}>
        <span className="artist-first" aria-hidden="true">{first}</span>
        {last && <span className="artist-last" aria-hidden="true">{last}</span>}
      </h2>}

      {(budgetHref || instagram) && <div className="artist-modal-actions">
        {budgetHref && <a className="artist-button artist-button-budget" href={budgetHref} target="_blank" rel="noopener noreferrer"
          data-umami-event="Peça um orçamento" data-umami-event-tatuador={name ?? undefined}>
          {ARTIST_LABELS.budget}
        </a>}
        {instagram && <a className="artist-button artist-button-more" href={instagram} target="_blank" rel="noopener noreferrer"
          data-umami-event="Instagram do tatuador" data-umami-event-tatuador={name ?? undefined}>
          {ARTIST_LABELS.instagram}
        </a>}
      </div>}

      {(hasBio || styles.length > 0) && <section className="artist-modal-block artist-modal-about">
        <h3 className="section-label">{ARTIST_LABELS.about}</h3>
        <div>
          {hasBio && bio && <div className="artist-modal-bio rich-text"><PortableText value={bio} /></div>}
          {styles.length > 0 && <ul className="artist-tags" aria-label={ARTIST_LABELS.styles}>
            {styles.map((style) => <li key={style}>{style}</li>)}
          </ul>}
        </div>
      </section>}

      {gallery.length > 0 && <section className="artist-modal-block artist-modal-gallery">
        <h3 className="section-label">{ARTIST_LABELS.gallery}</h3>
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
      </section>}
    </div>}

    <Lightbox images={gallery} index={photoIndex} onChange={setPhotoIndex} onClose={() => setPhotoIndex(null)} />
  </dialog>;
}
