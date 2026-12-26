import { Fragment } from "react";

// Na fonte de destaque, o "L" seguido de "A" ganha um ajuste fino para o pé
// do L entrar por baixo do A, sem fresta (ver .kern-la em styles.css).
export function display(text: string) {
  return text.split(/(L(?=A))/).map((part, index) => part === "L"
    ? <span key={index} className="kern-la">L</span>
    : <Fragment key={index}>{part}</Fragment>);
}

// Nome em duas linhas: o primeiro nome grande e o resto (sobrenome) menor.
export function splitName(name: string) {
  const [first = "", ...rest] = name.trim().split(/\s+/);
  return { first, last: rest.join(" ") };
}

// "http://www.instagram.com/lastrotattoo" → "@lastrotattoo"
export function instagramHandle(url: string) {
  const name = url.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop();
  return name ? `@${name}` : url;
}
