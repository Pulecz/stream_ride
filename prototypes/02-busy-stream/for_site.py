#!/usr/bin/env python
"""Puts what a visitor needs into build/stream-ride/, ready to be copied onto a site that only gives out files.

Left out: the bots, the server, the tests, the logs. place.js says that nothing is written down there, and what lies beside it."""

import json
import shutil
import sys
from pathlib import Path

import serve

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = HERE / "build" / "stream-ride"
NOT = {"bots.js"}  # only this PC lets a bot ride
CODE = "https://github.com/Pulecz/stream_ride"
# What lies beside the game on the site, seen from its folder.
SITE = {"HOME": "../../index.html", "WIKI": "../open-games/", "CODE": CODE, "LICENCE": "LICENSE.txt", "NEWS": "../../news.html", "SEND": "../../send/", "PAGE": "extra/stream-ride/"}


def wanted() -> dict[str, Path]:
    page = {str(file.relative_to(HERE)): file for file in serve.FILES.values() if file.name not in NOT}
    return page | {"vendor/three/LICENSE": HERE / "vendor/three/LICENSE", "LICENSE.txt": ROOT / "LICENSE", "LICENSE-CONTENT.txt": ROOT / "LICENSE-CONTENT"}


def place(beside: dict[str, str]) -> str:
    """place.js for a copy with these things beside it. Every name of the original has to be there, or the page would not start."""
    text = (HERE / "place.js").read_text("utf-8")
    if "LOGS = false" not in text:
        raise SystemExit("place.js must say LOGS = false: a site cannot take a log")
    for name, address in beside.items():
        if text.count(f'const {name} = "";') != 1:
            raise SystemExit(f"place.js has no empty {name}")
        text = text.replace(f'const {name} = "";', f"const {name} = {json.dumps(address)};")
    return text


def build(out: Path, beside: dict[str, str] = SITE) -> list[Path]:
    """Copies, and says so if something lies there that is not ours: it deletes nothing."""
    files = wanted()
    for name, file in files.items():
        (out / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(file, out / name)
    (out / "place.js").write_text(place(beside), "utf-8")
    strangers = sorted(str(p.relative_to(out)) for p in out.rglob("*") if p.is_file() and str(p.relative_to(out)) not in files)
    if strangers:
        raise SystemExit(f"{out} also holds files that are not part of the page, move them away first: {strangers}")
    return [out / name for name in files]


if __name__ == "__main__":
    made = build(OUT)
    print(f"{OUT}\n{len(made)} files, {sum(file.stat().st_size for file in made) / 1024:.0f} KB. Copy the whole folder.")
    sys.exit(0)

