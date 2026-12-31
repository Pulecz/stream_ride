// What the page says, in English. words.ko.js says the same in Korean; a test compares the two. The chat is in chat.js.
export const words = {
  code: "en", name: "English", title: "Stream Ride",
  lead: "Ride once round the planet. Film what you meet. When nobody watches, it is over.",
  begin: { keys: "Press any key, and you are live.", gamepad: "Press a button, and you are live.", touch: "Tap, and you are live." },
  lessons: { pedal: "Pedal! Left, right, left, right.", aim: "Show them the goat!", thanks: "Somebody gave you something. Say thank you!", brake: "Now brake!", scream: "The chat is cheeky. Scream back!" },
  how: {
    keys: { pedal: "A and D in turn", aim: "The mouse aims the phone", thanks: "Space or click", brake: "Hold S", scream: "Space or click" },
    gamepad: { pedal: "The shoulder buttons in turn", aim: "The right stick aims the phone", thanks: "Lower button", brake: "Pull the left stick back", scream: "Lower button" },
    touch: { pedal: "L and R in turn, left thumb", aim: "Drag with the right thumb", thanks: "The big button", brake: "Hold the brake", scream: "The big button" },
  },
  hands: { keys: "A and D pedal, S brakes, the mouse aims, space or click screams and says thank you. A gamepad works too.", gamepad: "Shoulder buttons pedal, the left stick brakes, the right one aims, the lower button screams and says thank you.", touch: "L and R pedal, the right thumb aims, the big button screams and says thank you." },
  placeholder: "Early version: shapes, sounds and chat are placeholders.",
  watching: "watching", live: "LIVE", off: "OFF", tunnel: "No signal", empty: "All battery banks are empty. Ride fast!", swap: "Next phone",
  phones: ["", "That phone is broken. The next one is old.", "Broken too. The last one is a tablet."], rescue: (name) => `${name} throws you a battery bank!`, rescued: "And told some friends.", away: "Be right back", brake: "Brake",
  voice: { scream: "Scream", thanks: "Thank you!", enough: "Good enough" }, bubble: { scream: "AAAAAH!", thanks: "THANK YOU!", bam: "BONK!" },
  gifts: [(name) => `${name} gave 5 subs!`, (name) => `${name} donated a turnip!`, (name) => `${name} gave a sub to a goat!`, (name) => `${name} donated 100 socks!`], sayThanks: "Say thank you!",
  acts: {
    film: { goat: "Film the goat for 3 seconds!", fan: "Film the fan for 3 seconds!", soup: "Film the soup for 3 seconds!", puddle: "Film the puddle for 3 seconds!", sunset: "Film the sunset for 3 seconds!" },
    coast: "No pedals! Let it roll!", puddle: "Ride through the puddle!", rain: "Rain! Shake the phone dry!", rider: "That goat wants a ride. It sits behind you!",
    train: "A train! Brake!", sheep: "Sheep! Brake, or scream!", scooter: "A fan is catching up. Film them!", ufo: "What is THAT? Film it!", rocket: "A rocket! Film it!",
    eat: "Stop at the soup and eat it!", toilet: "The belly growls. Stop at the hut!", wind: "Wind! Push against it!", still: "Dare: brake and stand still!", fast: "Dare: go as fast as you can!",
  },
  tape: "Something came loose. Tape it!", tapeHow: { keys: "A and D in turn. Film it behind you!", gamepad: "Shoulder buttons in turn. Film it behind you!", touch: "L and R in turn. Film it behind you!" }, mended: "That holds for ever!", enough: "Good enough.", comesOff: "It was not good enough.",
  done: "Done!", missed: "Too late.", lost: { toilet: "Too late. Oh no.", scooter: "They wave and ride on.", train: "That was the barrier." },
  paused: "Paused. Push a pedal to go on.", sideways: "Turn the phone sideways.",
  ends: { bored: "Nobody is watching any more", cracked: "All three phones are broken", arrived: "Once round the planet!" },
  score: "Score", newBest: "New best!", numbers: (ride) => `${ride.most} watching at the best moment, ${ride.viewers} at the end. ${ride.metres} of ${ride.length} metres, falls: ${ride.falls}${ride.tape ? `, duct tape: ${ride.tape} m` : ""}.`,
  pictures: "Best moments", kinds: { goat: "goat", fan: "fan", soup: "soup", puddle: "puddle", sunset: "sunset", rider: "passenger", crash: "fall", sheep: "sheep", scooter: "scooter", train: "train", ufo: "UFO", rocket: "rocket", tape: "duct tape", party: "finish" },
  album: (n, all) => `Album: ${n} of ${all}`, fresh: "new", noRoom: "No room left for the album.",
  best: "Best rides on this device", rides: (n) => `Rides so far: ${n}`, falls: "falls", noStore: "This browser keeps no scores.",
  again: "Ride again", againHow: { keys: "Space rides again. M turns the sound off.", gamepad: "The lower button rides again.", touch: "" }, unwritten: "This ride was not written down: the server does not answer.",
};

