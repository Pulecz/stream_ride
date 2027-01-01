// What is this running on? One place decides, everything else asks here.
/** "touch": a phone or a tablet. "desktop": the main pointer is exact, so a laptop with a touch screen counts as a desktop. */
export const device = (match = (query) => matchMedia(query)) => (match("(pointer: coarse)").matches ? "touch" : "desktop");
/** Calls back when that changes: a laptop whose keyboard is folded away. */
export const onDevice = (act) => matchMedia("(pointer: coarse)").addEventListener("change", act);
/** How large the page is. Not innerWidth and innerHeight: in Safari those shrink while two fingers enlarge the page (D-065). */
export const pageWide = () => document.documentElement.clientWidth, pageHigh = () => document.documentElement.clientHeight;
/** A window as low as a phone held sideways. */
export const low = () => pageHigh() < 480;

