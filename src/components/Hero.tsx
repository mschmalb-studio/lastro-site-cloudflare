import { useRef, useState, type CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { useBrandContext } from "@/components/BrandProvider";
import { useHome } from "@/hooks/useHome";
import { HERO_ARROW_CYCLE_MS } from "@/config/site";
import { sanityImageSrc, sanityImageSrcSet } from "@/lib/brand";

export function Hero() {
  const { brand, error: brandError } = useBrandContext();
  const { home, error } = useHome();
  const section = useRef<HTMLElement>(null);
  const [failedBackground, setFailedBackground] = useState<string | null>(null);
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const logo = brand.logoMain?.url && brand.logoMain.url !== failedLogo ? brand.logoMain : null;
  const titles = [home?.titleLine1, home?.titleLine2].filter((line): line is string => !!line?.trim());
  const subtitles = [home?.subtitleLine1, home?.subtitleLine2].filter((line): line is string => !!line?.trim());
  const image = home?.heroImage;
  const message = error || brandError;
  // Só a seta tem animação; o tempo do ciclo vem de src/config/site.ts.
  const arrowStyle = {
    "--hero-arrow-cycle": `${HERO_ARROW_CYCLE_MS}ms`,
  } as CSSProperties;

  return <section id="inicio" ref={section} className="hero" style={arrowStyle}>
    {image?.url && image.url !== failedBackground && <img className="hero-background"
      // O CDN do Sanity entrega a imagem no tamanho da tela, e não o arquivo original.
      src={sanityImageSrc(image.url, 1920)} srcSet={sanityImageSrcSet(image.url)} sizes="100vw"
      alt={image.alt ?? ""} width={1920} height={1080} fetchPriority="high"
      onError={() => setFailedBackground(image.url)} />}
    <div className="hero-center">
      {logo?.url ? <>
        <img className="hero-logo" src={logo.url} alt={logo.alt ?? ""} fetchPriority="high"
          onError={() => setFailedLogo(logo.url)} />
        {titles.length > 0 && <h1 className="sr-only">{titles.join(" ")}</h1>}
      </> : titles.length > 0 && <h1 className="hero-title">
        {titles.map((line, index) => <span key={index}>{line}</span>)}
      </h1>}
    </div>
    <div className={`hero-bottom${subtitles.length === 1 ? " hero-bottom-single" : ""}`}>
      {subtitles.length > 0 && <div className="hero-subtitles">
        {subtitles.map((line, index) => <p key={index}>{line}</p>)}
      </div>}
      <button type="button" className="hero-scroll" aria-label="Rolar para baixo" onClick={() => {
        // Sem próxima seção, o botão não inventa destino nem desloca a página.
        const next = section.current?.nextElementSibling;
        if (next instanceof HTMLElement) next.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }}><ArrowDown size={32} strokeWidth={3} aria-hidden="true" /></button>
    </div>
    {message && <p role="status" className="hero-message">{message}</p>}
    {!home && !error && <p role="status" className="hero-message">Conteúdo não cadastrado no Sanity.</p>}
  </section>;
}
