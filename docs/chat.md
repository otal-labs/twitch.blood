---
title: Chat
description: Answers, limits, moderation, shared chats and timers.
---

# Chat

A handler gets a `twitch.Context` with every message and command:

| | |
|---|---|
| `ctx.reply("...")` | Answers the message |
| `ctx.say("...")` | Writes without pointing at it |
| `twitch.say(channel_id, "...")` | Writes anywhere, for example after an event |
| `ctx.text` | The message, without the `@name` that Twitch puts before a reply |
| `ctx.role()` | The user's highest role in the channel |
| `ctx.message` | All that Twitch sent, such as badges, emotes and cheers |
| `ctx.delete()`, `ctx.time_out(600)` | Moderation. The bot has to be a moderator |

A text of more than 500 characters becomes several messages, split between words. If Twitch takes a message but doesn't show it, for
example because AutoMod holds it, `reply` fails with `Dropped`.

## Messages that aren't commands

```blood
.Message(ctx) => if ctx.text.contains("good bot") { ctx.reply("Thank you!")? },
```

The bot never sees its own messages here.

## Limits

Twitch ignores a bot for an hour that writes too fast. The library waits before that happens. How long depends on what the bot is:

```blood
chat_limit: .Moderator,
```

| | |
|---|---|
| `.Regular` | 20 messages in 30 seconds, and one a second in each channel. This is the default |
| `.Moderator` | 100 in 30 seconds. Only if the bot is a moderator, a VIP or the broadcaster in **all** of its channels |
| `.Verified` | 7500 in 30 seconds. Only for bots that Twitch has verified |

The limits count for the account, so two programs with the same account don't know of each other.

## Moderation

The bot needs to be a moderator in the channel, and its user has to agree to the scopes:

```blood
more_scopes: [.ModeratorManageChatMessages, .ModeratorManageBannedUsers],
```

After you add one, the bot asks for it at the next start.

## Shared chats

In a shared chat, every channel gets the messages of all. The bot only looks at those from its own channel, or each channel's bot would
answer. `Config.foreign_chat` changes that, and `ctx.is_foreign()` tells them apart.

## Timers

```blood
timers: [twitch.Timer { name: "drink", minutes: 30 }],
```

The handler gets `.Timer("drink")` every half hour. [examples/timers.blood](../examples/timers.blood) first checks whether the channel is live.

## The badge of a bot

With `Config.act_as_app`, the bot writes with the application's token, and Twitch shows a badge for bots. For that the application needs a
client secret, and every broadcaster has to allow it with the scope `channel:bot` or make the bot a moderator.
