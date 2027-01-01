
// PLACEHOLDER words, written by a language model. People write the real ones (D-018, Q-3). The chat answers to the picture (D-017).
const LINES = {
  goat: ["GOAT", "that goat has seen things", "more goat pls"], fan: ["who is that??", "say hi to them!", "they are in the way lol"],
  soup: ["what is IN that soup", "soup stream soup stream", "you have to eat it"], puddle: ["is it deep", "do it. ride through it"], sunset: ["ok that is pretty", "wallpaper"],
  goat2: ["another goat", "same goat?"], fall: ["AAAAAA", "CLIP IT", "are the bags ok"], hole: ["the hole!! THE HOLE", "we all saw that hole"], hedge: ["that is a hedge"],
  cheek: ["is that your real riding", "my grandma films better", "left. no, the OTHER left", "are you lost", "boooring", "you ride like a table", "skill issue", "why so slow"],
  screamed: ["MY EARS", "ok ok sorry", "so loud", "again! again!"], runs: ["you scared it", "bye goat"], thanked: ["so polite", "aww"], missed: ["no thank you??", "rude"],
  rider: ["THE GOAT IS ON THE BIKE", "new moderator", "is it paying rent"], left: ["goodbye goat", "it had enough"], rain: ["it is raining on the lens", "I am wet and I am at home"], done: ["they did it", "LETS GO"], failed: ["we asked for ONE thing"], tunnel: ["hello?"],
  sheep: ["count them", "I fell asleep at four", "one of them is me"], scooter: ["who is behind you", "wave!!", "is that my neighbour"], train: ["CHOO CHOO", "it has a face", "why does it have a face"], ufo: ["ALIENS", "is that a GOAT up there", "they found us"], rocket: ["T minus nothing", "who parked that there", "to the moon"], party: ["you made it??", "FIREWORKS", "I am not crying"],
  barrier: ["STOP STOP STOP", "the barrier!!"], ate: ["chew!!", "how was it", "ten out of ten slurp"], growl: ["was that thunder", "that was the soup"], away: ["we wait", "brb stream best stream", "nobody say anything"], cloud: ["OH NO", "I can smell this stream", "open a window"], waves: ["they waved!", "bye neighbour"], brake: ["nice brakes", "that squeak"], wind: ["my hair", "hold on to the goat"],
  phone1: ["is this filmed with a potato", "my toaster has more pixels", "2009 called"], phone2: ["is that a TABLET", "can you even see the road", "my dad films like this"], rescue: ["we got you", "do NOT stop now", "told my whole family"],
  flag: ["checkpoint!", "you may die now", "saved"], fork: ["LEFT LEFT LEFT", "chat votes left", "go where the trouble is"], danger: ["YESSS", "what is that noise", "here we go"], safe: ["booooring", "my grandma goes left", "I brought a pillow"], truck: ["HOOOONK", "that was CLOSE", "where do they all go"], ditch: ["INTO THE DITCH", "they honked at you personally"], band: ["louder!!", "same song again", "I know that one"], yeti: ["IS THAT", "nobody will believe this", "it waves"],
  tape: ["DUCT TAPE", "here comes the engineer", "more tape", "is there any bike left"], mended: ["structurally sound", "my boat is held like that", "warranty void", "NASA is calling"], enough: ["that will not hold", "famous last words", "ship it"], "comes off": ["told you", "something fell off", "who could have known"],
  splash: ["my screen is wet"], selfie: ["they are so happy now"], bored: ["so. a road.", "zzz", "is this a still picture"], back: ["we are back", "I missed nothing"],
};
const NAMES = ["toast", "mikro", "no_brakes", "aunt_vera", "pixelhen", "ok_boat", "lumi", "gravel77"];

export const nameOf = (n) => NAMES[n % NAMES.length];

export function makeChat(list, most = 5) {
  const used = {}, seen = {}; let last = -9, who = 0;
  const say = (kind, now, look = "") => {
    const lines = LINES[kind]; if (!lines) return;
    const i = (used[kind] = (used[kind] ?? -1) + 1); if (i >= lines.length && kind !== "bored" && kind !== "cheek") return; // a line comes once a ride
    const item = document.createElement("li"); item.className = look; const name = document.createElement("b"); who = (who + 3) % NAMES.length;
    name.textContent = NAMES[who]; name.dataset.who = who; item.append(name, " ", lines[i % lines.length]); list.append(item); last = now;
    while (list.children.length > most) list.firstChild.remove();
  };
  return {
    clear() { list.replaceChildren(); for (const k in used) delete used[k]; for (const k in seen) delete seen[k]; last = -9; },
    hear(event, now) {
      if (event.type === "picture" && event.kind !== "crash") {
        if (now - last < 1.1) return; const often = (seen[event.kind] = (seen[event.kind] ?? 0) + 1); say(event.kind === "goat" && often > 3 ? "goat2" : event.kind, now);
      } else if (event.type === "fall") { say("fall", now); say(event.cause === "truck" ? "ditch" : event.cause, now); } else if (["splash", "selfie", "barrier", "ate", "away", "cloud", "waves", "rescue", "tape", "comes off", "fork", "flag"].includes(event.type)) say(event.type, now); else if (event.type === "phone") say(`phone${event.n}`, now); else if (event.type === "way") say(event.way === 2 ? "danger" : "safe", now); else if (event.type === "mended") say(event.whole ? "mended" : "enough", now);
      else if (event.type === "brake") { if (now - last > 3) say("brake", now); }
      else if (event.type === "back") say("back", now);
      else if (event.type === "cheek") say("cheek", now, "cheeky");
      else if (event.type === "scream" && event.cheeky) say("screamed", now); else if (event.type === "runs" && event.kind === "goat") say("runs", now);
      else if (event.type === "thanks") say("thanked", now); else if (event.type === "rider") say("rider", now); else if (event.type === "rider left") say("left", now);
      else if (event.type === "act" && ["rain", "wind", "toilet"].includes(event.what)) say(event.what === "toilet" ? "growl" : event.what, now);
      else if (event.type === "act over" && !event.off && !["rain", "rider"].includes(event.what) && (event.done || event.what !== "scooter")) say(event.what === "gift" ? (event.done ? "" : "missed") : event.done ? "done" : "failed", now);
    },
    quiet(ride, now) { if (now - last > 7 && ride.viewers < 70) say("bored", now); },
  };
}

