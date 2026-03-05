# Makefile для прототипу Telegram Receipt Bot (Node.js)
# Команди передбачають наявність відповідних npm-скриптів у package.json.

SHELL := /usr/bin/env bash

.PHONY: install bot server dev

install:
	@echo "Installing npm dependencies..."
	npm install

bot:
	@echo "Starting Telegram bot..."
	npm run start:bot

server:
	@echo "Starting receipt mock server..."
	npm run start:server

dev:
	@echo "Starting bot and server in development mode..."
	# Очікується, що в package.json буде налаштовано паралельний запуск, наприклад через npm-run-all
	npm run dev

