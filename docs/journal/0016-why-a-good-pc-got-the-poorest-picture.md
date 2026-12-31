# 0016 - Why a good PC got the poorest picture

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, C8, T-027
- **Decisions:** D-049
- **Done when:** the reason is named with numbers, and a repair or a reason for none stands here
- **Tag:** none

## What + why
On 2026-12-31 the owner rode three times in Firefox, in a window of 3124 x 1440 on a screen with 175 pictures a second. In the
first ride 6.9 percent of the frames were late, in the others 2.1 and 2.2. The game took away sharpness, shadows, outlines and
every second picture of the phone, and gave none of it back.

**The game was not too heavy.** The same Firefox at the same size, without a window on the screen, needs 1.3 ms for a picture
with everything in it and 0.8 ms for the poorest. At 175 a second there are 5.7. In 1500 frames of a ride at most two were late,
while the computer was busy with other work.

**What it was instead is not proven.** In the last 44 seconds of the first ride a container on the same computer used 58 seconds
of processor time and read 417 MB from the disk. The second and the third ride had 99.9 frames a second both, which looks like a
limit and not like load. Nothing in the game sets one on a computer.

**The mistake of the game** was what it did about it. It counted late frames and drew less, but never looked whether that
helped. And it took a step back only after 720 frames without a single late one, which two late ones in a hundred prevent for
ever. Now, on a computer, it compares after a while at the poorest level: when a frame does not take at least 8 percent less
time than with everything, it draws everything again and accepts the late ones. With the numbers of the first ride that is a
poor picture for 25 seconds, once. After a real load is over it comes back too, later each time.

## Concepts explained
- **Late is not the same as slow.** A frame is late when the whole computer did not bring it to the screen in time. Only a part
  of that is drawing. Drawing less repairs only that part.
- **Judge a remedy by its effect.** A program that reacts to a symptom has to check whether the symptom went away, or it makes
  things worse in every case it did not think of.

## Key files walked
- `prototypes/02-busy-stream/pace.js` - `pacer()`, the whole logic, without a page and a clock, so that a test can be any
  computer.
- `prototypes/02-busy-stream/page.test.js` - five made-up computers: C8 twice, G11.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** a Firefox without a window draws as fast as one with a window. **Would break if:** the way onto the screen is
  what costs time; then the next log shows it, since it now holds the time of a frame for each level. **DESIGN bet:** D-049.
- **Not changed:** phones. There a hot device is the reason, and drawing less helps it to cool down even when no frame gets
  faster.

## How to verify
`make test`, the lines C8 and G11 of the page. After the next ride: `make rides` prints the time of a frame at each level.
