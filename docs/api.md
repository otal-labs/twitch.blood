---
title: The Twitch API
description: Every endpoint as a function, pages and rate limits.
---

# The Twitch API

`twitch.helix` has a function for each endpoint, with the name from [Twitch's reference](https://dev.twitch.tv/docs/api/reference/):

```blood
let users = twitch.helix.get_users(login: ["alice", "bob"])?
let live = twitch.helix.get_streams(user_id: [users[0].id.clone()])?.data
let _ = twitch.helix.create_poll(
    broadcaster_id: users[0].id.clone(),
    title: "Next game?",
    choices: [twitch.helix.CreatePollChoice { title: "Chess" }, twitch.helix.CreatePollChoice { title: "Go" }],
    duration: 60,
)?
```

What an endpoint demands comes first, and everything optional has a name. In a request, `.None` leaves a field out. Each function's comment
links to its page and names its scopes. If there are several, one of them is usually enough.

A function returns what is useful: a list, one thing where there is always one, or a `Page`.

## Pages

A `Page` has `data`, and `next()` is where the next one begins. To get more than one:

```blood
let streams = twitch.helix.collect(500) { after => try twitch.helix.get_streams(game_id: ["509658"], first: .Some(100), after: after.clone()) }?
```

## Whose token

A request goes out as the bot's user. If nobody has signed in, or with `Config.act_as_app`, it's the application where Twitch allows that.

Some things only a broadcaster can do, such as starting a poll. If they have [signed in](signing-in.md#broadcasters) too, ask as them:

```blood
provide { twitch.Helix.As(ctx.channel_id()) } {
    let _ = twitch.helix.get_polls(ctx.channel_id())?
}
```

## Limits

Twitch gives every token points that fill up again over a minute, usually 800. A request waits if there are none left. A 429 that has another reason, such as a second raid,
fails at once as an `Api` error with Twitch's words.

A lost connection or an error on Twitch's side is tried again where doing it twice does no harm. A chat message isn't one of these.

## An endpoint that's missing

```blood
let answer = twitch.Helix.execute(twitch.helix.Request { method: .Get, route: "GET /new", path: "/new?id=1" })?
let data: twitch.RawJson = answer.json()?
```
