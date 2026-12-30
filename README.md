# twitch.blood

**[Documentation](https://otal-labs.github.io/twitch.blood/)** · [Getting started](https://otal-labs.github.io/twitch.blood/docs/getting-started/) · [Changelog](https://otal-labs.github.io/twitch.blood/changelog/)

A Twitch bot library written in [Blood](https://github.com/anomalyco/blood). It has:

- all 150 endpoints in the Twitch API's reference
- all 83 EventSub subscription types, over WebSockets, webhooks and conduits
- chat commands, with roles, cooldowns and usage texts
- every way to sign in that a bot needs, and tokens that renew themselves
- a reader for any channel's chat that needs no account

What it does for you:

- A command is a variant of an enum. The compiler refuses one that can't work.
- Rate limits, chat limits, reconnects and expired tokens are handled for you.
- The first start shows a link to sign the bot in with. There are no tokens to copy.
- A bot's tests run without a token or a network.

## Before you use it

Blood is pre-alpha and changes without backward compatibility. This library needs exactly version 0.0.28, as
[discord.blood](https://github.com/otal-labs/discord.blood) does, so one bot can use both.

Blood's TLS and cryptography have not been audited. Don't use it where a leaked token would do real harm.

The tests run against local servers. Connecting and receiving events were also tried with the test server of Twitch's own command line
tool, and the connection to EventSub and the sign-in errors with Twitch itself. No bot with a real account has run on it yet.

## Your first bot

You need [Blood 0.0.28](https://github.com/anomalyco/blood/releases) and Clang 16 or newer as `clang` on your `PATH`.

Make a folder with two files. `package.blood`:

```blood
Package {
    name: "hello",
    entry: "hello.main",
    toolchain: "0.0.28",
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio],
    deps: [
        Dep {
            name: "twitch",
            source: .Git { url: "https://github.com/otal-labs/twitch.blood", tag: "v0.2.0", path: "twitch" },
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio],
        },
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] },
    ],
    grants: [
        Grant { source: .Blood, via: ["http", "schedule"], caps: [.Clock] },
        Grant { source: .Blood, via: ["http", "tls"], caps: [.Fs] },
        Grant { source: .Blood, via: ["http", "tls.io"], caps: [.Fs, .Net] },
    ],
}
```

`main.blood`:

```blood
namespace hello

@derive(twitch.Commands)
enum Command {
    /// Rolls a die
    Roll { sides: u64 = 6 },
    /// Points at another channel
    @twitch.Commands(aliases: "so", role: .Moderator)
    Shoutout { who: twitch.Login },
}

fn on_update(update: twitch.Update<Command>) needs { twitch.Chat, std.sys.Clock } fails { twitch.Error } {
    match update {
        .Command { ctx, command: .Roll { sides } } => ctx.reply("You rolled ${std.sys.Clock.now() / 1000 % std.num.max(sides, 1) + 1}.")?,
        .Command { ctx, command: .Shoutout { who } } => ctx.say("Have a look at https://twitch.tv/${who.user()?.login}")?,
        .Event(.ChannelRaid(raid)) => twitch.say(raid.to_broadcaster_user_id, "Welcome, ${raid.from_broadcaster_user_name}!")?,
        _ => {},
    }
}

pub fn main() needs { std.sys.Env } fails { twitch.Error } {
    let config = twitch.Config { events: [.ChannelRaid], ..twitch.Config.from_env() }
    provide { http.Client.Host, twitch.Settings.Of(move config), twitch.Live } {
        twitch.run<Command>() { update => try on_update(update) }?
    }
}
```

Register an application in the [developer console](https://dev.twitch.tv/console/apps), with the client type Public and
`http://localhost` as its redirect URL, and copy its client ID. Then:

```sh
blood pkg lock
blood build -o ./hello
TWITCH_CLIENT_ID=your-client-id TWITCH_CHANNELS=your-channel ./hello
```

The bot prints a link. Open it with the account the bot should have, and agree. Now write `!roll 20` in the channel. Ctrl-C stops the bot
once its handlers have finished.

It keeps its tokens in `twitch-tokens.json`, which only you can read. Don't commit that file.

The `caps` say what the bot may touch. Blood asks for them again for the packages that `http` uses, which are the three `grants`.

## Guides

| | |
|---|---|
| [Commands](docs/commands.md) | Arguments, choices, roles, cooldowns |
| [Chat](docs/chat.md) | Answers, limits, moderation, shared chats, timers |
| [Events](docs/events.md) | Follows, raids, subscriptions and everything else Twitch tells |
| [The Twitch API](docs/api.md) | Every endpoint, pages, rate limits |
| [Signing in](docs/signing-in.md) | The bot, broadcasters, applications and extensions |
| [Webhooks and conduits](docs/webhooks.md) | Bots for many channels |
| [Reading chat without an account](docs/irc.md) | Any channel, over IRC |
| [Errors](docs/errors.md) | What can go wrong, and what users see |
| [Testing](docs/testing.md) | Tests without Twitch |

[examples](examples) has complete bots. Run one from this repository with `TWITCH_CLIENT_ID=... blood run examples.ping.main`.

## License

[MIT](LICENSE)
