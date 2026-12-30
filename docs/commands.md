---
title: Commands
description: Arguments, choices, roles and cooldowns of chat commands.
---

# Commands

An enum with `@derive(twitch.Commands)` holds the bot's commands. Each variant is one, and its doc comment says what it does:

```blood
@derive(twitch.Commands)
enum Command {
    /// Rolls a die
    Roll { sides: u64 = 6 },
    /// Repeats something
    @twitch.Commands(aliases: "echo", role: .Vip, cooldown: 10)
    Say { times: u64, text: str },
}
```

`!roll`, `!roll 20`, `!say 2 hello there` and `!echo 2 hello there` all work, in upper and lower case. `Config.prefix` changes the `!`.

## Arguments

| Type | What users write |
|---|---|
| `str` | One word, or several in quotes. In the last place it takes the rest of the message |
| `u64`, `i64`, `f64` | A number |
| `bool` | `on`, `yes` or `true`, and `off`, `no` or `false` |
| `twitch.Login` | A user's name, with or without `@`. `who.user()?` looks them up |
| An enum with `@derive(twitch.Choice)` | One of its variants in snake_case |

A field is optional if it's an `Option` or has a default. Those come last. For a type of your own, implement `twitch.Argument`.

If something doesn't fit, the bot answers with the usage, such as `Usage: !roll [sides] (sides has to be a whole number from 0)`.

## Rules

`@twitch.Commands(...)` on a variant takes:

| | |
|---|---|
| `name: "8ball"` | Another name than the variant's |
| `aliases: "so shout"` | More names |
| `role: .Moderator` | Who may use it: `Everyone`, `Subscriber`, `Vip`, `Moderator` or `Broadcaster`, and everybody above |
| `cooldown: 30` | How many seconds it rests in a channel after each use. Moderators don't wait |

Those who may not use a command get no answer, and neither does somebody during a cooldown, because that would fill the chat. To say
something instead, check in the handler:

```blood
fn on_quote(ctx: twitch.Context) needs { twitch.Chat } fails { twitch.Error } {
    ctx.need_role(.Subscriber)?
    ctx.cooldown("quote", 60)?
    ctx.reply("\"Hello\"")?
}
```

`ctx.cooldown` counts for each user. Both fail with `Refused`, which the bot answers with.

## A list of commands

`twitch.list_commands<Command>("!", ctx.role())` is a line with all commands that somebody may use. A name that isn't one of the bot's
commands reaches the handler as a normal message, because it may be another bot's.

## What the compiler refuses

Two commands with the same name or alias, a required argument after an optional one, names with spaces or capitals, and a command
without a doc comment.
