import { useCallback, useEffect, useRef, useState } from "react";
import { ARTIST_HASH_PREFIX, ARTIST_LABELS, SECTION_LABELS, budgetMessage } from "@/config/site";
import { whatsappMessageHref } from "@/lib/whatsapp";
import { useArtists, type Artist } from "@/hooks/useHomeSections";
import { imagePosition, imageSrc } from "@/lib/image";
import { ArtistModal } from "@/components/ArtistModal";

// Largura máxima pedida ao Sanity para a foto do cartão (cerca do dobro da exibida, para telas nítidas).
const CARD_IMAGE_WIDTH = 1400;

// Identificador do perfil no endereço: o slug do Sanity (ou o id, se faltar o slug).
const artistKey = (artist: Artist) => artist.slug?.trim() || artist._id;

// Nome em duas linhas: o primeiro nome grande e o resto (sobrenome) menor.
function splitName(name: string) {
  const [first = "", ...rest] = name.split(/\s+/);
  return { first, last: rest.join(" ") };
}

function ArtistCard({ artist, onOpen }: { artist: Artist; onOpen: () => void }) {
  const photo = artist.profileImage;
  const src = photo ? imageSrc(photo, CARD_IMAGE_WIDTH) : null;
  const styles = (artist.specialties ?? []).filter((style) => !!style?.trim());
  const name = artist.name?.trim() || null;
  const { first, last } = splitName(name ?? "");
  const budgetHref = artist.whatsapp?.trim()
    ? whatsappMessageHref(artist.whatsapp.trim(), budgetMessage(first)) : null;
  // No celular, tocar na foto traz ela para a frente do nome; tocar fora devolve.
  const [front, setFront] = useState(false);
  const photoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!front) return;
    const away = (event: PointerEvent) => {
      if (!photoRef.current?.contains(event.target as Node)) setFront(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [front]);

  return <article className="artist-card">
    {name && <h3 className="artist-name" aria-label={name}>
      <span className="artist-first" aria-hidden="true">{first}</span>
      {last && <span className="artist-last" aria-hidden="true">{last}</span>}
    </h3>}
    {photo && src && <div ref={photoRef} className={`artist-photo${front ? " is-front" : ""}`}
      onClick={() => setFront((value) => !value)}>
      <img src={src} alt={photo.alt ?? ""} loading="lazy" decoding="async"
        style={{ objectPosition: imagePosition(photo) }} />
    </div>}
    <div className="artist-extra">
      {styles.length > 0 && <ul className="artist-tags" aria-label={ARTIST_LABELS.styles}>
        {styles.map((style) => <li key={style}>{style}</li>)}
      </ul>}
      <div className="artist-actions">
        {budgetHref && <a className="artist-button artist-button-budget" href={budgetHref} target="_blank" rel="noopener noreferrer"
          data-umami-event="Peça um orçamento" data-umami-event-tatuador={name ?? undefined}>
          {ARTIST_LABELS.budget}{name && <span className="sr-only"> com {name}</span>}
        </a>}
        <button type="button" className="artist-button artist-button-more" aria-haspopup="dialog" onClick={onOpen}
          data-umami-event="Saiba mais" data-umami-event-tatuador={name ?? undefined}>
          {ARTIST_LABELS.more}{name && <span className="sr-only"> sobre {name}</span>}
        </button>
      </div>
    </div>
  </article>;
}

// Seção 2: tatuadores (schema Pessoas / Colaboradores), em ordem alfabética.
export function Artists() {
  const { artists } = useArtists();
  const visible = artists.filter((artist) => !!artist.name?.trim());
  const [openKey, setOpenKey] = useState<string | null>(null);
  // Indica se a janela foi aberta por um clique aqui (e não por um link direto).
  const openedHere = useRef(false);
  // Posição da página quando a janela abriu: ao fechar, a página volta exatamente para ela.
  const savedScroll = useRef<number | null>(null);

  // Recoloca a página onde estava (o navegador pode movê-la ao voltar no histórico).
  const restoreScroll = () => {
    const y = savedScroll.current;
    savedScroll.current = null;
    if (y === null) return;
    const apply = () => window.scrollTo({ top: y, behavior: "instant" });
    requestAnimationFrame(() => { apply(); setTimeout(apply, 60); });
  };

  // O endereço da página (#tatuador-...) decide qual janela está aberta.
  // Assim o botão "voltar" do celular fecha a janela, e o link pode ser compartilhado.
  useEffect(() => {
    const readHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash.startsWith(ARTIST_HASH_PREFIX)) {
        openedHere.current = false;
        setOpenKey(null);
        restoreScroll();
      } else {
        if (savedScroll.current === null) savedScroll.current = window.scrollY;
        setOpenKey(hash.slice(ARTIST_HASH_PREFIX.length));
      }
    };
    readHash();
    window.addEventListener("popstate", readHash);
    window.addEventListener("hashchange", readHash);
    return () => {
      window.removeEventListener("popstate", readHash);
      window.removeEventListener("hashchange", readHash);
    };
  }, []);

  const open = (artist: Artist) => {
    openedHere.current = true;
    savedScroll.current = window.scrollY;
    window.history.pushState(null, "", `#${ARTIST_HASH_PREFIX}${encodeURIComponent(artistKey(artist))}`);
    setOpenKey(artistKey(artist));
  };

  const close = useCallback(() => {
    setOpenKey(null);
    if (openedHere.current) {
      // Volta uma página no histórico: desfaz o endereço criado ao abrir.
      openedHere.current = false;
      window.history.back();
    } else {
      // Aberto por link direto: só limpa o endereço, sem sair do site.
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      restoreScroll();
    }
  }, []);

  const selected = openKey ? visible.find((artist) => artistKey(artist) === openKey) ?? null : null;

  return <section id="tatuadores" className="page-section artists" data-empty={visible.length === 0}>
    {visible.length > 0 && <>
      <h2 className="artists-heading">
        <span className="section-label">{SECTION_LABELS.artists}</span>
        {SECTION_LABELS.artistsAside && <span className="section-label artists-heading-aside">{SECTION_LABELS.artistsAside}</span>}
      </h2>
      <div className="artists-list">
        {visible.map((artist) => <ArtistCard key={artist._id} artist={artist} onOpen={() => open(artist)} />)}
      </div>
    </>}
    <ArtistModal artist={selected} onClose={close} />
  </section>;
}
