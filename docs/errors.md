---
title: Errors
description: What can go wrong, what users see, and what goes to the log.
---

# Errors

Everything that talks to Twitch fails with `twitch.Error`:

| | |
|---|---|
| `Api(error)` | Twitch said no. `error.status` is the HTTP status, `error.message` its words, which can change |
| `Unauthorized { whose }` | Somebody's token doesn't work any more, and there is no new one. They have to sign in again |
| `RateLimited` | Twitch refused a request 4 times with a 429, although it waited each time |
| `Dropped { code, message }` | Twitch took a chat message but doesn't show it |
| `Transport` | No answer came. For a change, it's unknown whether Twitch made it |
| `Decode` | The answer isn't what this version expects |
| `Invalid` | It can't work like this, so it wasn't sent |
| `Refused { why }` | The bot itself says no |
| `CannotRun` | The bot can't start or go on |
| `Cancelled` | The bot stops |

```blood
twitch.helix.unban_user("1", twitch.bot_id()?, "7") catch {
    // They weren't banned.
    twitch.Error.Api(error) if error.status == 400 => (),
    _ => ?
}
```

## What users see

Only `Refused` is told in chat, and `Usage: ...` for a command that was written wrongly. Everything else goes to the log, because it says
nothing to users and may hold things that aren't for them.

```blood
fail .Refused { why: "The poll is still running." }
```

## Values that don't fit

If a single value of an event or answer can't be read, its field gets the default, and an item of a list is left out. It never costs the bot
the whole event.

## The log

`twitch.Live` writes to the error output: failed handlers, refused subscriptions, lost connections, and why a bot can't start. For another
log, list the layers of `twitch.Live` yourself and put your own `std.Log` in place of `twitch.LogToStderr`.

Tokens are never printed. They're a `twitch.Secret`, which shows as `hidden`.
