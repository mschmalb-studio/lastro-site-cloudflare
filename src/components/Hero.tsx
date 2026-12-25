import { Fragment, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useBrandContext } from "@/components/BrandProvider";
import { useHome } from "@/hooks/useHome";
import { companyQueryOptions } from "@/hooks/useFooter";
import { HERO_DISPLAY, HERO_INFO } from "@/config/site";

// Na fonte de destaque, o "L" seguido de "A" ganha um ajuste fino para o pé
// do L só encostar na base do A (ver .kern-la em styles.css).
function display(text: string) {
  return text.split(/(L(?=A))/).map((part, index) => part === "L"
    ? <span key={index} className="kern-la">L</span>
    : <Fragment key={index}>{part}</Fragment>);
}

function lineBreaks(lines: readonly string[]) {
  return lines.map((line, index) => <Fragment key={index}>{index > 0 && <br />}{line}</Fragment>);
}

// "http://www.instagram.com/lastrotattoo" → "@lastrotattoo"
function instagramHandle(url: string) {
  const name = url.replace(/\/+$/, "").split("/").pop();
  return name ? `@${name}` : url;
}

export function Hero() {
  const { error: brandError } = useBrandContext();
  const { home, error } = useHome();
  const { data: company } = useQuery(companyQueryOptions);
  const section = useRef<HTMLElement>(null);
  const message = error || brandError;

  const sanityTitles = [home?.titleLine1, home?.subtitleLine1].filter((line): line is string => !!line?.trim());
  const main = HERO_DISPLAY.main.trim();
  const lines: string[] = main ? [...HERO_DISPLAY.lines] : sanityTitles;
  const label = (main ? [main, ...lines] : lines).join(" ");

  const email = company?.generalEmail?.trim() || null;
  const instagram = company?.instagram || null;
  const tagline = home?.titleLine2?.trim() || null;

  function scrollDown() {
    // Vai até a próxima seção visível (seções sem conteúdo ficam escondidas).
    let next = section.current?.nextElementSibling ?? null;
    while (next instanceof HTMLElement && next.dataset["empty"] === "true") next = next.nextElementSibling;
    if (next instanceof HTMLElement) next.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  const arrow = <button type="button" className="hero-scroll" aria-label="Rolar para baixo" onClick={scrollDown}>
    <svg viewBox="0 0 120 84" fill="none" stroke="currentColor" strokeWidth="22" strokeLinejoin="miter" aria-hidden="true">
      <path d="M10 12 L60 66 L110 12" />
    </svg>
  </button>;

  return <section id="inicio" ref={section} className="hero">
    {label && <h1 className="hero-display" aria-label={label}>
      {main && <span className="hero-main">{display(main)}</span>}
      {lines.map((line, index) => index === lines.length - 1
        ? <span key={index} className="hero-line hero-line-last"><span>{display(line)}</span>{arrow}</span>
        : <span key={index} className="hero-line">{display(line)}</span>)}
    </h1>}
    <div className="hero-info">
      <p className="hero-info-wrap">{tagline}</p>
      <p>{lineBreaks(HERO_INFO.neighborhood)}</p>
      <p>{lineBreaks(HERO_INFO.hours)}</p>
      <p>
        {email && <a href={`mailto:${email}`}>{email}</a>}
        {email && instagram && <br />}
        {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer">{instagramHandle(instagram)}</a>}
      </p>
    </div>
    {message && <p role="status" className="hero-message">{message}</p>}
    {!home && !error && <p role="status" className="hero-message">Conteúdo não cadastrado no Sanity.</p>}
  </section>;
}
