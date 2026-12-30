---
title: Signing in
description: Tokens for the bot, for broadcasters, applications and extensions.
---

# Signing in

## The bot

At the first start, `twitch.run` prints a link. Whoever opens it signs in with the bot's account and agrees to what the bot's settings need.
The tokens then stay in `Config.token_file`, `twitch-tokens.json` by default, which only you can read. Whoever has that file can act as the
bot.

An access token lives for some hours. The library gets a new one when it's needed, and checks all of them once an hour, as Twitch demands.

If you have tokens already, put them into TWITCH_ACCESS_TOKEN and TWITCH_REFRESH_TOKEN. They're only for the first start: the file goes
first. To sign in with another account, delete the file.

## Public or confidential

The application's client type is on its page in the [developer console](https://dev.twitch.tv/console/apps):

| | |
|---|---|
| Public | Has no secret, which suits a bot that others run on their own computers. If the bot is off for 30 days, somebody has to sign in again |
| Confidential | Has a secret, in TWITCH_CLIENT_SECRET. Webhooks, conduits and the bot's badge need it |

## Broadcasters

A bot can act for more users than its own, such as a broadcaster who wants polls:

```blood
let user = twitch.sign_in([.ChannelManagePolls], false) { code => std.sys.Stdio.eprintln("Open ${code.verification_uri}") }?
provide { twitch.Helix.As(user.user_id) } { let _ = twitch.helix.get_polls(user.user_id)? }
```

The tokens go into the same file. `twitch.Accounts.all()` lists the users.

## With a website

If you have a web server, send the user to Twitch and take the `code` that comes back:

```blood
let url = twitch.auth.authorize_url("your-client-id", "https://example.com/back", [.ChannelBot], state: "made-up")
let tokens = twitch.auth.exchange_code("the-code", "https://example.com/back")?
let user = twitch.auth.keep(tokens)?
```

Take a new random `state` for each user and compare it when they come back, or somebody could slip their own account to your user. An
application without a secret also needs a `code_challenge`.

`twitch.auth` has `validate`, `refresh` and `revoke` too.

## Extensions

With `Config.extension`, the library signs what the extension endpoints need. For one that is about a channel, name it with
`twitch.Helix.As(channel_id)`. To check a token that your extension's frontend sent along:

```blood
let key = twitch.auth.ExtensionKey { secret: twitch.Secret.new("base64 from the console"), owner_id: "12826" }
let viewer = twitch.auth.read_extension_token(key, "the-token", std.sys.Clock.wall().ns / 1_000_000_000)?
```
