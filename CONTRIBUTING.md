# Contributing

You need Blood 0.0.28 and Clang 16 or newer as `clang` on your `PATH`, and Node 24 to run the generator.

```sh
blood pkg fetch
blood check && blood lint && blood test
```

## Layout

| Folder | Namespace | What it holds |
|---|---|---|
| `twitch/core` | `twitch` | Timestamps, errors, pages and other types every part uses |
| `twitch/helix` | `twitch.helix` | One function per endpoint of the Twitch API, tokens and rate limits |
| `twitch/auth` | `twitch.auth` | Signing in, scopes, and the tokens of extensions |
| `twitch/eventsub` | `twitch.eventsub`, `twitch.events` | WebSocket sessions, webhooks, and the events' types |
| `twitch/bot` | `twitch`, `twitch.bot` | Commands, chat, settings, and the running bot |
| `twitch/irc` | `twitch.irc` | Reading chat without an account |
| `twitch/ws` | `twitch.ws` | The WebSocket client |
| `tools/gen` | | Writes the generated code from `tools/gen/spec.json` |
| `tools/docs` | `docs` | Copies the code of the README and the guides to where `blood check` sees it |
| `website` | | The documentation site, made from `docs`, the README and the source. Its README says how to run it |

After a change to a guide, run `blood run tools/docs && blood check`. CI does the same. Delete `examples/from_docs_tests.blood` before
`blood lint`, which would complain about the guides' unused names.

Never edit a generated file. Change the generator and run `node tools/gen/gen.mjs`; CI fails if the two differ.

## Rules

- **Protocol code does no I/O.** Sessions, rate limits and the pace of chat are state machines: bytes, events and the time go in, and what to
  do comes out. A thin layer does the sockets. That makes every reconnect and limit testable without a network.
- **I/O goes through a service.** A function that talks to Twitch has `needs { twitch.Helix }`, so a bot's tests can provide a stub.
- **Unknown is normal.** Twitch adds values without warning. An enum it can extend has an `Unknown` variant, a missing field gets its default,
  and an unknown event is passed on as raw JSON.
- **Nothing from the network may trap.** Use `get`, `checked_*` and `?` on data from outside. A trap ends the bot.
- **A token never appears** in an error, a log line or `Show` output.
- **`blood check` isn't proof.** Build something that uses the code too: some things are only refused then.
- Names follow `blood guide naming`, style follows `blood guide style`. Comments say why, not what.
