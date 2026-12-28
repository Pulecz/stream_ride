# P1. Bare `make` prints help. Everything here also runs from the root: make proto-run|proto-check|proto-test P=01-one-hill
SHELL := bash
.DEFAULT_GOAL := help
.PHONY: help run phone rides test headless-check
PORT ?=
ADDRESS ?=
# seconds, see the second prototype
LIMIT ?= 120

help: ## list targets
	@grep -hE '^[a-z-]+:.*?## ' $(MAKEFILE_LIST) | sed -E 's/^([a-z-]+):.*## /  \1\t/'

run: ## play on this PC
	@python serve.py $(if $(PORT),--port $(PORT))

phone: ## play on the phone: home network, address and QR code
	@python serve.py --phone $(if $(PORT),--port $(PORT)) $(if $(ADDRESS),--address $(ADDRESS))

rides: ## what the logs of your own rides say (A7, B2)
	@node rides.js

test: ## the rules, the bots and the server, without a browser
	@timeout -k 5 $(LIMIT) node --test --test-reporter=spec rules.test.js || { s=$$?; [ $$s -lt 124 ] || echo "stopped after $(LIMIT) s: a test never ends"; exit $$s; }
	@python test_serve.py

headless-check: ## whole rides in Chromium and Firefox without a window; pictures in build/
	@uv run --quiet --script check.py

