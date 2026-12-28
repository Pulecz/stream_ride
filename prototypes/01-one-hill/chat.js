
// PLACEHOLDER words, written by a language model. People write the real ones (D-018, Q-3). The chat answers to the picture (D-017).
const LINES = {
  goat: ["GOAT", "that goat has seen things", "more goat pls"], fan: ["who is that??", "say hi to them!", "they are in the way lol"],
  soup: ["what is IN that soup", "soup stream soup stream", "you have to eat it"], puddle: ["is it deep", "do it. ride through it"], sunset: ["ok that is pretty", "wallpaper"],
  goat2: ["another goat", "same goat?"], fall: ["AAAAAA", "CLIP IT", "are the bags ok"], hole: ["the hole!! THE HOLE", "we all saw that hole"], hedge: ["that is a hedge"],
  splash: ["my screen is wet"], selfie: ["they are so happy now"], bored: ["so. a road.", "zzz", "is this a still picture"], back: ["we are back", "I missed nothing"],
};
const NAMES = ["toast", "mikro", "no_brakes", "aunt_vera", "pixelhen", "ok_boat", "lumi", "gravel77"];

export function makeChat(list, most = 5) {
  const used = {}, seen = {}; let last = -9, who = 0;
  const say = (kind, now) => {
    const lines = LINES[kind]; if (!lines) return;
    const i = (used[kind] = (used[kind] ?? -1) + 1); if (i >= lines.length && kind !== "bored") return; // a line comes once a ride
    const item = document.createElement("li"), name = document.createElement("b"); who = (who + 3) % NAMES.length;
    name.textContent = NAMES[who]; name.dataset.who = who; item.append(name, " ", lines[i % lines.length]); list.append(item); last = now;
    while (list.children.length > most) list.firstChild.remove();
  };
  return {
    clear() { list.replaceChildren(); for (const k in used) delete used[k]; for (const k in seen) delete seen[k]; last = -9; },
    hear(event, now) {
      if (event.type === "picture" && event.kind !== "crash") {
        if (now - last < 1.1) return; const often = (seen[event.kind] = (seen[event.kind] ?? 0) + 1); say(event.kind === "goat" && often > 3 ? "goat2" : event.kind, now);
      } else if (event.type === "fall") { say("fall", now); say(event.cause, now); } else if (event.type === "splash" || event.type === "selfie") say(event.type, now);
      else if (event.type === "back") say("back", now);
    },
    quiet(ride, now) { if (now - last > 7 && ride.viewers < 70) say("bored", now); },
  };
}

