// When the game cannot go on, it says so like a person: what happened, what helps, and a way out. What a programmer needs lies
// folded below. The same way out stands on the start screen.
import { CODE, HOME, LICENCE } from "./place.js";

function link(text, to, aside) {
  const a = document.createElement("a");
  Object.assign(a, { textContent: text, href: to });
  if (aside) Object.assign(a, { target: "_blank", rel: "noopener" }); // the game stays open beside it
  return a;
}

/** Back to the site, the code, the licence: those that this copy has (place.js). */
export function wayOut(words) {
  const all = [[words.home, HOME, false], [words.source, CODE, true], [words.licence, LICENCE, true]];
  return all.filter(([, to]) => to).map((one) => link(...one));
}

/** kind: no3d, lost or other. The first trouble stays, since what comes after it mostly comes from it. */
export function showTrouble(box, words, kind, what) {
  if (!box.hidden) return;
  const [title, helps] = words.trouble[kind];
  const part = (name, ...inside) => { const e = document.createElement(name); e.append(...inside); return e; };
  const ways = part("p", link(words.retry, location.href, false), ...wayOut(words)); ways.className = "out";
  const more = part("details", part("summary", words.trouble.report), part("pre", String(what?.stack ?? what)));
  box.replaceChildren(part("h2", title), part("p", helps), ways, more);
  box.hidden = false;
}
