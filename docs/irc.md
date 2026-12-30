---
title: Reading chat without an account
description: Any channel's chat over IRC, with no sign-in and no permission.
---

# Reading chat without an account

`twitch.irc.read_chat` reads the chat of any channel. It needs no account, no application and no permission:

```blood
twitch.irc.read_chat(["acme"]) { m =>
    if m.command == "PRIVMSG" { std.sys.Stdio.eprintln("${m.user}: ${m.text()}") }
    true
}?
```

It goes on until the closure returns false, and connects again by itself. Besides chat messages it gets everything else in the
channel, such as `USERNOTICE` for subscriptions and raids or `CLEARCHAT` for bans. `m.tag("display-name")` reads one of
[Twitch's tags](https://dev.twitch.tv/docs/chat/irc#irc-tag-reference).

[examples/read_chat.blood](../examples/read_chat.blood) prints the chat of some channels.

## It can't write, and it isn't encrypted

Twitch's chat servers only take TLS up to version 1.2, and Blood only has 1.3. So this uses Twitch's port without encryption. Nothing secret
goes over it, but somebody on the way could change what arrives. Don't let anything important depend on it, such as who won something.

For everything else, use `twitch.run`. It's what Twitch recommends for bots.
