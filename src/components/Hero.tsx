import { useRef, useState, type CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { useBrandContext } from "@/components/BrandProvider";
import { useHome } from "@/hooks/useHome";
import { HERO_ARROW_CYCLE_MS, HERO_ENTRY_DURATION_MS, HERO_LOGO_DELAY_MS, HERO_TEXT_DELAY_MS } from "@/config/site";

export function Hero() {
  const { brand, error: brandError } = useBrandContext();
  const { home, error } = useHome();
  const section = useRef<HTMLElement>(null);
  const [failedBackground, setFailedBackground] = useState<string | null>(null);
  const [loadedLogo, setLoadedLogo] = useState<string | null>(null);
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const logo = brand.logoMain?.url && brand.logoMain.url !== failedLogo ? brand.logoMain : null;
  const ready = !logo?.url || loadedLogo === logo.url;
  const titles = [home?.titleLine1, home?.titleLine2].filter((line): line is string => !!line?.trim());
  const subtitles = [home?.subtitleLine1, home?.subtitleLine2].filter((line): line is string => !!line?.trim());
  const image = home?.heroImage;
  const message = error || brandError;
  const animationStyle = {
    "--hero-entry-duration": `${HERO_ENTRY_DURATION_MS}ms`,
    "--hero-logo-delay": `${HERO_LOGO_DELAY_MS}ms`,
    "--hero-text-delay": `${HERO_TEXT_DELAY_MS}ms`,
    "--hero-arrow-cycle": `${HERO_ARROW_CYCLE_MS}ms`,
  } as CSSProperties;

  return <section id="inicio" ref={section} className="hero" style={animationStyle}>
    {image?.url && image.url !== failedBackground && <img className="hero-background" src={image.url}
      alt={image.alt ?? ""} width={1920} height={1080} fetchPriority="high"
      onError={() => setFailedBackground(image.url)} />}
    <div className="hero-center">
      {logo?.url ? <>
        <img key={logo.url} className={`hero-logo${ready ? " hero-drop" : " hero-content-pending"}`} src={logo.url} alt={logo.alt ?? ""}
          onLoad={() => setLoadedLogo(logo.url)} onError={() => setFailedLogo(logo.url)} />
        {titles.length > 0 && <h1 className="sr-only">{titles.join(" ")}</h1>}
      </> : titles.length > 0 && <h1 className="hero-title hero-drop">
        {titles.map((line, index) => <span key={index}>{line}</span>)}
      </h1>}
    </div>
    <div className={`hero-bottom${subtitles.length === 1 ? " hero-bottom-single" : ""}`}>
      {subtitles.length > 0 && <div className={`hero-subtitles${ready ? " hero-drop" : " hero-content-pending"}`} key={subtitles.join("\n")}>
        {subtitles.map((line, index) => <p key={index}>{line}</p>)}
      </div>}
      <button type="button" className="hero-scroll" aria-label="Rolar para baixo" onClick={() => {
        // Sem próxima seção, o botão não inventa destino nem desloca a página.
        const next = section.current?.nextElementSibling;
        if (next instanceof HTMLElement) next.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }}><ArrowDown size={24} strokeWidth={1.5} aria-hidden="true" /></button>
    </div>
    {message && <p role="status" className="hero-message">{message}</p>}
    {!home && !error && <p role="status" className="hero-message">Conteúdo não cadastrado no Sanity.</p>}
  </section>;
}
