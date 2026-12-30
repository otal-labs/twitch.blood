---
title: Webhooks and conduits
description: Bots for many channels.
---

# Webhooks and conduits

A bot normally connects to Twitch over one WebSocket. That's enough for up to 300 subscriptions, and only for events that the bot's own
account may see. At most 10 of them can be for users who haven't signed in with the application, such as `StreamOnline` for a stranger's channel. For more, there are two other ways. Both need the application's client secret, and every broadcaster has to allow the
application the scopes first, see [signing in](signing-in.md#broadcasters). For chat that is `channel:bot`.

## Webhooks

Twitch sends every event to an address of yours:

```blood
transport: .Webhook { callback: "https://example.com/eventsub", secret: twitch.Secret.new("10 to 100 characters") },
```

Then use `serve` instead of `run`, and provide the endpoint:

```blood
provide { http.Client.Host, twitch.Settings.Of(twitch.Config.from_env()), twitch.Live, twitch.eventsub.Endpoint } {
    twitch.serve<Command>(8080) { update => try on_update(update) }?
}
```

It listens on this machine's own address, so put a proxy or tunnel with HTTPS in front. It takes `POST /eventsub`, checks Twitch's signature
and the message's age, and drops what it has seen before.

Webhook subscriptions stay when the bot stops, with the address and the secret they were made with. Before you change one of the two, remove
them. The next start makes new ones:

```blood
let removed = twitch.eventsub.unsubscribe_all("https://example.com/eventsub")?
```

[examples/webhook.blood](../examples/webhook.blood) is a whole bot.

## Conduits

A conduit spreads events over several connections, its shards, which can be in different processes:

```blood
transport: .Conduit { id: "the-conduit's-id", shards: 4, first: 0, end: .Some(2) },
```

This process has the shards 0 and 1, and another one with `first: 2` has the rest. Make the conduit once with
`twitch.helix.create_conduit(shard_count: 4)`. A single process that has all shards can leave out the `id`: it finds the application's conduit
or makes one. The bot runs with `twitch.run` as usual. The subscriptions belong to the conduit, so they survive a restart, and Twitch keeps
events of a channel on one shard.
