// A few lines to the team, without a login and without a name (D-044). They go to a small program beside the page, which asks for a
// little calculation first, so that robots stay away. Where there is no such program the button leads to a form somewhere else (D-054).
import { FORM, LOGS, PAGE, SEND } from "./place.js";

const bytes = (text) => new TextEncoder().encode(text), sha = (text) => crypto.subtle.digest("SHA-256", bytes(text));
const hex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** The first number that, put behind what is asked for this text in this hour, gives a checksum beginning with so many zero bits. */
export async function proofOf(body, { hour, bits }) {
  const asked = hex(await sha(`feedback:${hour}:${hex(await sha(body))}`));
  for (let n = 0; ; n += 256) {
    const tries = await Promise.all(Array.from({ length: 256 }, (_, i) => sha(asked + (n + i).toString(16))));
    const found = tries.findIndex((digest) => Math.clz32(new DataView(digest).getUint32(0)) >= bits); if (found >= 0) return (n + found).toString(16);
  }
}

async function call(what, more = {}) { // credentials: else the name of somebody who is logged in beside the game would go along
  const answer = await fetch(SEND + what, { credentials: "omit", signal: AbortSignal.timeout(15000), ...more });
  let said = null; try { said = await answer.json(); } catch { /* where no such program runs, the answer is some page */ }
  return { status: answer.status, said };
}
const asks = async () => { try { const { status, said } = await call("proof"); return status === 200 && Number.isInteger(said?.hour) && said.bits >= 0 && said.bits <= 24 ? said : null; } catch { return null; } };

/** "sent", "many" or "later". The hour may have changed meanwhile, so a refused calculation is made once more. */
async function send(text, seed, website) {
  const body = JSON.stringify({ text, page: `${PAGE}?seed=${seed}`, website });
  try {
    for (let tries = 0; tries < 2; tries++) {
      const asked = await asks(); if (!asked) break;
      const { status } = await call("feedback", { method: "POST", body, headers: { "X-Proof": await proofOf(body, asked) } });
      if (status === 200) return "sent"; if (status === 429) return "many"; if (status !== 403) break;
    }
  } catch { /* no answer: the text stays in the box */ }
  return "later";
}

/** The button and the box on the end screen. words, seed: ask for what counts now. */
export function makeFeedback($, words, seed) {
  const box = $("box"), button = $("feedback"), label = (text) => { button.lastElementChild.textContent = text; }; let there = null, sending = false, what = "", thanks = false;
  const show = () => { const letter = words().letter; for (const id of ["asks", "who", "send", "leave"]) $(id).textContent = letter[id]; if (LOGS) $("who").textContent = letter.here; $("answer").textContent = letter[what] ?? ""; };
  const say = (now) => { what = now; show(); };
  const close = () => { box.hidden = true; button.focus({ preventScroll: true }); };
  for (const type of ["keydown", "keyup", "pointerdown", "touchstart", "touchmove", "touchend"]) box.addEventListener(type, (e) => { e.stopPropagation(); if (e.key === "Escape") close(); }); // the game takes letters, clicks and fingers for itself
  button.addEventListener("click", () => { if (!SEND) { open(FORM, "_blank", "noopener"); return; } box.hidden = false; say(""); $("letter").focus({ preventScroll: true }); });
  $("leave").addEventListener("click", close);
  $("send").addEventListener("click", async () => {
    const text = $("letter").value.trim(); if (sending) return; if (!text) { say("empty"); $("letter").focus({ preventScroll: true }); return; }
    sending = $("send").disabled = true; say("moment"); const how = await send(text, seed(), $("website").value); sending = $("send").disabled = false; say(how);
    if (how === "sent") { $("letter").value = ""; thanks = button.disabled = true; label(words().letter.sent); close(); }
  });
  return {
    get open() { return !box.hidden; },
    /** A ride is over, so something new can be said. */
    fresh() { thanks = false; },
    /** At the end of a ride, and after a change of the language. */
    async offer() {
      button.disabled = thanks; label(thanks ? words().letter.sent : SEND ? words().feedback : words().form);
      if (SEND) { there ??= asks(); if (await there) button.hidden = false; } else button.hidden = !FORM;
    },
  };
}
