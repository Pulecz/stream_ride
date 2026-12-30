// What the page says, in English. words.ko.js says the same in Korean; a test compares the two. The chat is in chat.js.
export const words = {
  code: "en", name: "English", title: "Stream Ride",
  lead: "Ride once round the planet. Film what you meet. When nobody watches, it is over.",
  tries: {
    keys: { left: ["A", "left pedal"], right: ["D", "right pedal"], brake: ["S", "hold to brake"], aim: ["Mouse", "aims the phone"], voice: ["Space or click", "scream, or say thank you"] },
    gamepad: { left: ["Left shoulder", "left pedal"], right: ["Right shoulder", "right pedal"], brake: ["Left stick back", "hold to brake"], aim: ["Right stick", "aims the phone"], voice: ["Lower button", "scream, or say thank you"] },
    touch: { left: ["L", "left thumb"], right: ["R", "left thumb"], brake: ["Brake", "hold it"], aim: ["Drag", "right thumb aims"], voice: ["Big button", "scream, thank you"] },
  },
  tryAll: "Try all five once.", go: "Push a pedal, and you are live.",
  help: "Left, right, left, right goes straight. The same side twice makes a curve. Hold the brake to stop. Somebody gives something: say thank you. The chat is cheeky: scream back.",
  helpDesktop: "A gamepad works too.", placeholder: "Early version: shapes, sounds and chat are placeholders.",
  watching: "watching", live: "LIVE", off: "OFF", tunnel: "No signal", empty: "Battery empty. Ride fast to charge it.", away: "Be right back", brake: "Brake",
  voice: { scream: "Scream", thanks: "Thank you!" }, bubble: { scream: "AAAAAH!", thanks: "THANK YOU!", bam: "BONK!" },
  gifts: [(name) => `${name} gave 5 subs!`, (name) => `${name} donated a turnip!`, (name) => `${name} gave a sub to a goat!`, (name) => `${name} donated 100 socks!`], sayThanks: "Say thank you!",
  acts: {
    film: { goat: "Film the goat for 3 seconds!", fan: "Film the fan for 3 seconds!", soup: "Film the soup for 3 seconds!", puddle: "Film the puddle for 3 seconds!", sunset: "Film the sunset for 3 seconds!" },
    coast: "No pedals! Let it roll!", puddle: "Ride through the puddle!", rain: "Rain! Shake the phone dry!", rider: "That goat wants a ride. It sits behind you!",
    train: "A train! Brake!", sheep: "Sheep! Brake, or scream!", scooter: "A fan is catching up. Film them!", ufo: "What is THAT? Film it!", rocket: "A rocket! Film it!",
    eat: "Stop at the soup and eat it!", toilet: "The belly growls. Stop at the hut!", wind: "Wind! Push against it!", still: "Dare: brake and stand still!", fast: "Dare: go as fast as you can!",
  },
  done: "Done!", missed: "Too late.", lost: { toilet: "Too late. Oh no.", scooter: "They wave and ride on.", train: "That was the barrier." },
  paused: "Paused. Push a pedal to go on.", sideways: "Turn the phone sideways.",
  ends: { bored: "Nobody is watching any more", cracked: "The phone is broken", arrived: "Once round the planet!" },
  score: "Score", newBest: "New best!", numbers: (ride) => `${ride.most} watching at the best moment, ${ride.viewers} at the end. ${ride.metres} of ${ride.length} metres, falls: ${ride.falls}.`,
  pictures: "Best moments", kinds: { goat: "goat", fan: "fan", soup: "soup", puddle: "puddle", sunset: "sunset", rider: "passenger", crash: "fall", sheep: "sheep", scooter: "scooter", train: "train", ufo: "UFO", rocket: "rocket", party: "finish" },
  album: (n, all) => `Album: ${n} of ${all}`, fresh: "new", noRoom: "No room left for the album.",
  best: "Best rides on this device", rides: (n) => `Rides so far: ${n}`, falls: "falls", noStore: "This browser keeps no scores.",
  again: "Ride again", againHow: { keys: "Space rides again. M turns the sound off.", gamepad: "The lower button rides again.", touch: "" }, unwritten: "This ride was not written down: the server does not answer.",
};

