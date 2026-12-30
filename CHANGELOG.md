# Changelog

Until 1.0, a new minor version may change the API. Each version names the Blood version it needs.

## 0.2.0, Blood 0.0.28

- Needs Blood 0.0.28 instead of 0.0.23.
- TLS is a layer now, as Blood wants it. `twitch.Live` brings Blood's own, so a bot's `main` stays as it was. For another, list the layers of
  `twitch.Live` yourself and put yours in place of `tls.Unaudited`.
- In a bot's `package.blood`, each `Grant` needs a `source: .Blood`.

## 0.1.0, Blood 0.0.23

The first version.

- All 150 endpoints of the Twitch API and all 83 EventSub subscription types, generated from Twitch's documentation of 23 December 2026.
- `twitch.run` signs the bot in, subscribes and handles commands, messages, events and timers. `twitch.serve` does it over webhooks.
- `@derive(twitch.Commands)` for chat commands with roles, aliases and cooldowns, and `@derive(twitch.Choice)` for their choices.
- Tokens for the bot, broadcasters, the application and extensions, which renew themselves.
- `twitch.irc.read_chat` reads any channel's chat without an account.
- `twitch.testing` tests a bot without a network.
