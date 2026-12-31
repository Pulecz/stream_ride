# Security policy

Stream Ride is a page in the browser. It has no account, asks for no name and keeps scores and pictures on the device. Two parts
could hurt somebody who only plays, so a problem in them is reported privately first:

- **`make play-phone`** opens a small server for every device in the home network, as long as it runs. It gives out the files
  of the game and takes the log of a ride. A way to read or write anything else through it belongs here.
- **The page itself.** A link with `?seed=` in it, or a site that shows the game, that makes the page run somebody else's code
  or send something the player did not write and send off.

Anything else, a crash or a picture that is wrong, is an ordinary issue (`CONTRIBUTING.md`).

## How to report
On GitHub: the Security tab, "Report a vulnerability" (https://github.com/Pulecz/stream_ride/security/advisories/new).

Include what you found, how to reproduce it, and which commit (`git log -1 --format=%h`).

## What happens next
- A reply that the report was seen; no fix time is promised. The code was vibecoded and may be dangerous by design (see the
  first lines of the README).
- The fix ships with a commit message that does not carry the recipe.
- About a week later the details are published as an advisory, crediting you unless you ask not to be named.

Please do not publish the details before the advisory, or 90 days after your report, whichever comes first.
