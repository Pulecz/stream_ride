# P2. Bare `make` prints help. Everything here also runs from the root: make proto-run|proto-check|proto-test P=02-busy-stream
SHELL := bash
.DEFAULT_GOAL := help
.PHONY: help run phone phone-speed rides site pages pictures bot-rides korean test headless-check webkit
PORT ?=
ADDRESS ?=
# seconds; twice what the tests take. -k kills for good: node catches the first signal, and a test that loops may never act on it
LIMIT ?= 400
# the tests wait for whatever else the PC does, and never the other way round
# The lowest priority, and four processors: node starts helpers of its own beside the four it is asked for, and took six. The
# last four, since everything else on a PC crowds onto the first ones.
LOW := nice -n 19 $(shell n=$$(nproc 2>/dev/null || echo 0); command -v taskset >/dev/null && [ "$$n" -gt 4 ] && echo taskset -c $$((n - 4))-$$((n - 1)))

help: ## list targets
	@grep -hE '^[a-z-]+:.*?## ' $(MAKEFILE_LIST) | sed -E 's/^([a-z-]+):.*## /  \1\t/'

run: ## play on this PC
	@python serve.py $(if $(PORT),--port $(PORT))

phone: ## play on the phone: home network, address and QR code
	@python serve.py --phone $(if $(PORT),--port $(PORT)) $(if $(ADDRESS),--address $(ADDRESS))

rides: ## what the logs of your own rides say (C8)
	@node rides.js

site: ## the folder for a site that only gives out files: build/stream-ride/
	@python for_site.py

pages: ## the branch gh-pages with the game, and the wiki when WIKI= names its built folder; pushes nothing
	@python -B pages.py $(if $(WIKI),"$(WIKI)")

pictures: ## the picture for a card on the site: docs/pictures/card.jpg, about 30 s
	@uv run --quiet --script pictures.py card

bot-rides: ## twelve whole rides of the bots with pictures, chat and numbers: build/panel/, about 3 minutes
	@uv run --quiet --script pictures.py rides

phone-speed: ## how smooth it is on a phone at the USB cable (C8), about a minute: make phone-speed ASK="--serial NAME"
	@uv run --quiet --script phone.py $(ASK)

korean: ## docs/korean.md: every sentence in English and Korean side by side
	@node korean.js

test: ## the rules, the bots, the page without a browser, the server and the folder for the site
	@$(LOW) timeout -k 5 $(LIMIT) node --test --test-reporter=spec rules.test.js page.test.js || { s=$$?; [ $$s -lt 124 ] || echo "stopped after $(LIMIT) s: a test never ends"; exit $$s; }
	@python test_serve.py
	@python test_for_site.py

headless-check: ## whole rides in Chromium and Firefox without a window; pictures in build/
	@$(LOW) uv run --quiet --script check.py

webkit: ## the engine of Safari in the size of an iPhone, about 40 s; needs podman and an image, and says which
	@$(LOW) python -B webkit.py

