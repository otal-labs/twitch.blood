---
title: Testing
description: Tests of a bot without a token or a network.
---

# Testing

Make an event with `twitch.testing`, pass it to `twitch.handle`, and look at what the bot wrote:

```blood
test "roll answers" {
    provide { twitch.testing.Offline } {
        twitch.handle<Command>(twitch.testing.message("!roll 1")) { update => try on_update(update) }
        assert twitch.testing.replies() == ["You rolled 1."]
    }
}
```

| | |
|---|---|
| `testing.message("!roll 1")` | Somebody called Alice writes in the channel `acme` |
| `testing.message("!ban bob", .Moderator)` | The same with a role |
| `testing.chat("hi")` | Only the message, to change before it goes into `.ChannelChatMessage(...)` |
| `testing.replies()` | What the bot has written |

For any other event, build the `twitch.Event` yourself:

```blood
let raid = twitch.Event.ChannelRaid(twitch.events.ChannelRaid { from_broadcaster_user_name: "Bob", viewers: 5, ..std.Default.default() })
```

`twitch.HelixStub.requests()` has every request with its route, path and body. For an endpoint whose answer matters, say it first:

```blood
twitch.HelixStub.reply("GET /users", 200, "{\"data\":[{\"id\":\"8\",\"login\":\"bob\"}]}")
twitch.HelixStub.reply("POST /moderation/bans", 403, "{\"message\":\"no\"}")
```

[examples/moderator_tests.blood](../examples/moderator_tests.blood) tests two commands.

## With Twitch's own tool

The [Twitch CLI](https://dev.twitch.tv/docs/cli) has a server that sends made-up events. Set `Config.eventsub_url` and `Config.api_url` to it.
The normal client refuses servers on
your own computer, so provide one that takes them:

```blood
provide {
    std.sys.Host, std.tasks.PoolTasks, http.DnsLookup, twitch.Live,
    http.Client.Reactor(http.ClientReactorConfig { allow_http: true, allow_private_ips: true }),
    twitch.Settings.Of(twitch.Config { eventsub_url: .Some("ws://127.0.0.1:8080/ws"), ..twitch.Config.from_env() }),
} {
    twitch.run<Command>() { update => try on_update(update) }?
}
```

The tool has no chat messages and only the endpoint for subscriptions, so the rest needs a small server of your own.
