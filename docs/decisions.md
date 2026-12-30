# Decisions

Choices behind the first version, why, and how to change each.

| Choice | Why | To change it |
|---|---|---|
| Endpoints, events and scopes are generated from Twitch's documentation | Twitch has no OpenAPI file, but a markdown copy of every page. It's the only way to prove that nothing is missing | `tools/gen` |
| `spec.json` has names, types and values, but none of Twitch's text | The text is Twitch's. The comments link to it instead | `tools/gen/fetch.mjs` |
| The generator is JavaScript | It reads web pages and writes text, and Node is on every CI machine | `tools/gen` |
| The newest Blood, and the same one as discord.blood | Blood is young and every version fixes much, and one bot should be able to use both libraries | `workspace.blood`, together with discord.blood |
| The WebSocket code is a copy of discord.blood's | Two packages can't share it without a third one that both need | Move both into a package |
| The bot signs in with a link instead of a token | A token has to be copied, expires, and needs the right scopes. The bot knows its scopes itself | `Config.access_token` |
| Tokens are in a file next to the bot | A refresh token of a public application works only once, so the newest has to be kept | `Config.token_file` |
| Handlers run at the same time, without an order | A slow one mustn't hold up a chat | `Config.handlers: 1` |
| Somebody without the role for a command gets no answer | An answer to each would fill the chat | `ctx.need_role` in the handler |
| IRC only reads, without an account | Twitch's chat servers have no TLS 1.3, and a token mustn't travel in the clear | `twitch/irc`, once Blood has TLS 1.2 or Twitch 1.3 |
| No cache | A bot on Twitch hears about little that it would have to remember | |
| The copyright holder is OTAL Software Limited | The repository belongs to otal-labs | `LICENSE` |

## What was tried, and against what

| | |
|---|---|
| Local servers in the tests | Every request path, expired tokens, reconnects, webhooks, IRC, a whole bot |
| The Twitch CLI's EventSub server | Subscribing, five kinds of events, being moved to another server, stopping |
| Twitch itself | The connection to EventSub with its welcome, the answers to made-up tokens, reading a channel's chat over IRC |
| Not at all | Anything that needs a real account: signing in to the end, chat messages over EventSub, writing, webhooks and conduits |
