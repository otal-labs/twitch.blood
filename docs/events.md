---
title: Events
description: Follows, raids, subscriptions and everything else that Twitch tells a bot.
---

# Events

Name the kinds of events in the bot's settings, and the bot subscribes to them for each of its channels:

```blood
events: [.ChannelFollow, .ChannelRaid, .StreamOnline],
```

They arrive as `Update.Event`:

```blood
.Event(.ChannelFollow(follow)) => twitch.say(follow.broadcaster_user_id, "Hello ${follow.user_name}!")?,
.Event(.StreamOnline(stream)) => twitch.say(stream.broadcaster_user_id, "Here we go!")?,
```

The names are Twitch's own: `channel.chat.clear` is `ChannelChatClear`. A second version of an event that Twitch still sends in both has a
`V2` behind it. The [reference](https://dev.twitch.tv/docs/eventsub/reference/) says what each one means.

## What a bot may see

Many events are only for the broadcaster or a moderator. The bot asks for the scopes that its events need when it signs in, but the
account also needs the role: `ChannelFollow` works where the bot is a moderator, and `ChannelSubscribe` only in the channel of the account that
signed in. For subscriptions in somebody else's channel, take [webhooks or a conduit](webhooks.md).

If Twitch refuses one, the log says which and why, and the bot goes on with the rest.

## Other topics

`Config.topics` takes what isn't about one of the bot's channels, or needs more than a channel:

```blood
topics: [.ChannelRaid { from_broadcaster_user_id: .Some("12826") }, .UserWhisperMessage { user_id: "999" }],
```

`ChannelRaid` in `events` is for raids that arrive. This one is for those that leave.

## When something is missing

- Twitch may add fields and values at any time. A value without a name here is `.Unknown("...")`, and an event without a type arrives as
  `Event.Unknown` with its JSON.
- A time that Twitch leaves empty is a `Timestamp` with `is_set() == false`.
- Twitch sends some events twice. The library drops the second.
- If Twitch asks the bot to move to another server, it reads both until the new one works, so nothing is lost. After a lost connection,
  whatever happened meanwhile is: Twitch doesn't send it again.
- If a broadcaster takes back their permission, the handler gets `Update.Revoked`.
