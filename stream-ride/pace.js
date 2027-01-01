// Watches how long the pictures take and says how much the page shall draw: level 0 is everything, `least` the smallest. Knows no page and no clock, so that
// a test can tell it any frames (D-028). During a ride it only leaves things out. What it takes back comes between two rides, so that nobody sees the picture go to and fro (D-058).
const ROUND = 90, LATE = 0.022, STAYS = 4, HELPED = 0.92; // frames; seconds; rounds at the bottom before the look back; what is left of a frame's time when drawing less has helped

/** hand: a phone. It gets warm, so what it once left out it takes back only when all is calm, and never because nothing was gained. */
export function pacer(least, hand) {
  const now = { level: 0, vain: 0, useless: false, means: [] }; // useless: everything is left out and that has gained nothing. vain: so many times it drew everything again, since less had gained nothing. means: seconds a frame took at each level, the last rounds there
  let frames = 0, sum = 0, slow = 0, late = 0, calm = 0, rounds = 0, settled = false; const lost = [];
  const go = (level) => { now.level = level; frames = sum = slow = late = calm = rounds = 0; };
  const lose = () => { if (now.level >= least) return; lost[now.level] = (lost[now.level] ?? 0) + 1; settled = false; go(now.level + 1); };
  const wait = (times = Infinity) => (times < 2 ? 8 : hand ? Infinity : 8 * 4 ** times); // calm rounds before something comes back; where it was too slow twice a phone stays down, and a computer waits for minutes
  return Object.assign(now, {
    go,
    tell(seconds) {
      frames += 1; sum += seconds; if (seconds > LATE) slow += 1; if (frames < ROUND) return now.level;
      const many = slow > ROUND / 3, mean = sum / frames; rounds += 1; now.means[now.level] = rounds === 1 || many ? mean : (now.means[now.level] + mean) / 2;
      late = slow > 2 ? late + 1 : 0; calm = slow > (hand ? 0 : 1) ? 0 : calm + 1; frames = sum = slow = 0;
      if (now.vain < 2 && (many || (late > 3 && !settled))) lose(); // a third of the frames at once, or a few in four rounds one after the other
      if (!hand && now.level === least && rounds >= STAYS) now.useless = now.means[least] > HELPED * now.means[0];
      return now.level;
    },
    /** Before the next ride: what comes back. */
    between() {
      if (now.useless) { now.vain += 1; settled = true; go(0); } // something else on this computer is late, and nobody has to look at a poor picture for that
      else { const quiet = calm; let to = now.level; while (to > 0 && quiet >= wait(lost[to - 1])) to -= 1; if (to !== now.level) go(to); }
      now.useless = false; return now.level;
    },
  });
}
