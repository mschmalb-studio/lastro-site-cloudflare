import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useBrandContext } from "@/components/BrandProvider";
import { HEADER_ICON_ROTATION_DEG, HEADER_WELCOME, HEADER_WORDMARK, NAV_ITEMS } from "@/config/site";
import { display } from "@/lib/display";
import type { BrandImage } from "@/lib/brand";

function HeaderIcon({ image }: { image: BrandImage }) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const measure = (img: HTMLImageElement) => {
    if (img.naturalWidth && img.naturalHeight) setSize({ width: img.naturalWidth, height: img.naturalHeight });
  };
  // Com o site montado no servidor, a imagem pode terminar de carregar antes de o
  // React assumir a página; nesse caso o onLoad não dispara e o ícone ficava oculto.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) measure(img);
  }, [image.url]);
  if (!image.url || failed) return null;
  const radians = HEADER_ICON_ROTATION_DEG * Math.PI / 180;
  const width = size?.width ?? 1;
  const height = size?.height ?? 1;
  // A caixa acompanha os limites reais após a rotação, não os limites originais.
  const rotatedWidth = Math.abs(width * Math.cos(radians)) + Math.abs(height * Math.sin(radians));
  const rotatedHeight = Math.abs(width * Math.sin(radians)) + Math.abs(height * Math.cos(radians));
  const style = {
    "--icon-box-ratio": rotatedWidth / rotatedHeight,
    "--icon-width-ratio": width / rotatedHeight,
    "--icon-height-ratio": height / rotatedHeight,
    "--icon-rotation": `${HEADER_ICON_ROTATION_DEG}deg`,
    visibility: size ? "visible" : "hidden",
  } as CSSProperties;
  return <span className="header-icon" style={style}>
    <img ref={imgRef} src={image.url} alt={image.alt ?? ""} onError={() => setFailed(true)}
      onLoad={(event) => measure(event.currentTarget)} />
  </span>;
}

export function Header() {
  const { brand } = useBrandContext();
  const pathname = useLocation({ select: (location) => location.pathname });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  // true quando o "LASTRO" gigante do hero já passou por baixo do header.
  const [pastHero, setPastHero] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // Barra clara: usa o ícone principal (escuro), não a versão clara.
  const icon = brand.iconMain;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  // Acompanha o "LASTRO" do hero pela rolagem. O elemento é procurado de novo a
  // cada verificação, porque o React pode trocá-lo depois que a página carrega
  // (era isso que fazia o header virar "LASTRO" logo de cara no celular).
  // Em páginas sem hero (como a 404), o header já começa mostrando o nome.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const heroName = document.querySelector(".hero-main");
      if (!heroName) { setPastHero(true); return; }
      const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 64;
      setPastHero(heroName.getBoundingClientRect().bottom <= headerHeight);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  useEffect(() => {
    setActive("");
    const sections = NAV_ITEMS.map(({ href }) => document.getElementById(href.slice(1)))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length) return;
    const headerHeight = Math.round(document.querySelector(".site-header")?.getBoundingClientRect().height ?? 64);
    const visible = new Set<string>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }
      const first = sections.find((section) => visible.has(section.id));
      setActive(first ? `#${first.id}` : "");
    }, { rootMargin: `-${headerHeight}px 0px -40% 0px`, threshold: 0 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const bodyOverflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    const main = document.querySelector("main");
    const previousInert = main?.inert ?? false;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    if (main) main.inert = true;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(wrapper.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? [])
        .filter((element) => element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = rootOverflow;
      if (main) main.inert = previousInert;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onNav(event: MouseEvent<HTMLAnchorElement>, href: string) {
    setOpen(false);
    toggle.current?.focus();
    if (pathname !== "/") return;
    event.preventDefault();
    const section = document.getElementById(href.slice(1));
    if (!section) return;
    section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    window.history.replaceState(window.history.state, "", href);
  }

  return <div ref={wrapper} {...(open ? { role: "dialog", "aria-modal": true as const, "aria-label": "Menu de navegação" } : {})}>
    <header className="site-header">
      <div className="header-inner">
        <div className="shrink-0">
          {(HEADER_WORDMARK || icon?.url) && <button type="button" className="header-top" aria-label="Voltar ao topo"
            onClick={() => {
              setOpen(false);
              window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
            }}>{HEADER_WORDMARK
              ? <span className={`header-wordmark${HEADER_WELCOME && pastHero ? " is-past" : ""}`} aria-hidden="true">
                <span className="header-wordmark-track">
                  {HEADER_WELCOME && <span>{display(HEADER_WELCOME)}</span>}
                  <span>{display(HEADER_WORDMARK)}</span>
                </span>
              </span>
              : icon?.url && <HeaderIcon key={icon.url} image={icon} />}</button>}
        </div>
        <nav className="desktop-nav" aria-label="Navegação principal">
          {/* Links simples (e não <Link> do roteador): o roteador marcava todos como
              "página atual", o que confundia leitores de tela e anulava o sublinhado. */}
          {NAV_ITEMS.map(({ label, href }) => <a key={href} href={`/${href}`}
            onClick={(event) => onNav(event, href)} className="header-link"
            aria-current={active === href ? "location" : undefined}>{label}</a>)}
        </nav>
        <button ref={toggle} type="button" className="menu-toggle" aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen((value) => !value)}>
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>
    </header>
    <nav id="menu-mobile" className="mobile-nav" aria-label="Navegação móvel" hidden={!open}>
      {NAV_ITEMS.map(({ label, href }) => <a key={href} href={`/${href}`}
        onClick={(event) => onNav(event, href)} aria-current={active === href ? "location" : undefined}>{label}</a>)}
    </nav>
  </div>;
}
