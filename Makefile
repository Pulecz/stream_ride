# Stream Ride. Bare `make` prints this list and does nothing else.
SHELL := bash
.DEFAULT_GOAL := help
.PHONY: help play play-phone site pages rides test check webkit readers-check proto-new proto-list proto-run proto-check proto-test
NOW := prototypes/02-busy-stream

# release-check, for whoever publishes; the head of the file says where it looks for llm_slop_rules.
include release.mk
# docs-check, hook, settings and the other targets of llm_vibecoding_standard. Sets no default goal.
include standard.mk

help: ## list targets
	@grep -hE '^[a-zA-Z0-9_-]+:.*?## ' $(MAKEFILE_LIST) \
	  | awk '{ printf "  \033[36m%-14s\033[0m %s\n", substr($$0, 1, index($$0, ":") - 1), substr($$0, index($$0, " ## ") + 4) }'

play: ## play on this PC (PORT=8470 for another port)
	@$(MAKE) --no-print-directory -C $(NOW) run

play-phone: ## play on a phone in the home network: prints the address and a QR code
	@$(MAKE) --no-print-directory -C $(NOW) phone

site: ## the folder for a site that only gives out files; copy it there yourself
	@$(MAKE) --no-print-directory -C $(NOW) site

pages: ## the branch gh-pages for GitHub Pages (WIKI=folder puts the built wiki beside the game); pushes nothing
	@$(MAKE) --no-print-directory -C $(NOW) pages $(if $(WIKI),WIKI="$(abspath $(WIKI))")

rides: ## what the logs of your own rides say
	@$(MAKE) --no-print-directory -C $(NOW) rides

test: readers-check ## the readers' check, the rules, the bots, the page without a browser, the servers
	@python -B scripts/test_readers_check.py
	@$(MAKE) --no-print-directory -C prototypes/01-one-hill test
	@$(MAKE) --no-print-directory -C $(NOW) test

check: ## whole rides in Chromium and Firefox without a window
	@$(MAKE) --no-print-directory -C $(NOW) headless-check

webkit: ## the engine of Safari in the size of an iPhone; needs podman and an image, and says which
	@$(MAKE) --no-print-directory -C $(NOW) webkit

readers-check: ## refuse what readers shall not find: addresses, paths, names (DESIGN D-031)
	@python -B scripts/readers_check.py

proto-new: ## a new prototype, with a README that asks for its question and bar first: make proto-new P=03-slug
	@test -n "$(P)" || { echo "usage: make proto-new P=NN-slug"; exit 1; }
	@test ! -e "prototypes/$(P)" || { echo "prototypes/$(P) already exists"; exit 1; }
	@cp -r prototypes/TEMPLATE "prototypes/$(P)"
	@echo "prototypes/$(P) created. Fill README.md (question + kill criteria) BEFORE writing code."

proto-list: ## each prototype with its verdict
	@for d in prototypes/[0-9]*/; do printf '%-28s %s\n' "$$d" "$$(grep -h '^Verdict:' "$$d/README.md" || echo '(no Verdict line)')"; done

proto-run: ## run one prototype: make proto-run P=01-one-hill
	@test -n "$(P)" || { echo "usage: make proto-run P=NN-slug"; exit 1; }
	@$(MAKE) -C "prototypes/$(P)" run

proto-check: ## one prototype in the browsers: make proto-check P=01-one-hill
	@test -n "$(P)" || { echo "usage: make proto-check P=NN-slug"; exit 1; }
	@$(MAKE) -C "prototypes/$(P)" headless-check

proto-test: ## the tests of one prototype: make proto-test P=01-one-hill
	@test -n "$(P)" || { echo "usage: make proto-test P=NN-slug"; exit 1; }
	@$(MAKE) -C "prototypes/$(P)" test
