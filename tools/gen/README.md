# The generator

`twitch/helix/generated`, `twitch/eventsub/generated` and `twitch/auth/generated` come from Twitch's documentation.

```sh
node tools/gen/fetch.mjs   # reads https://dev.twitch.tv/docs and writes spec.json
node tools/gen/gen.mjs     # writes the Blood code from spec.json
```

`fetch.mjs` compares each entry's table of fields with its JSON example, and prints where they differ. Many examples are cut short with
dots, which it says too. Those are no problem. A field that is "only in the example" is one that the table forgot.

`gen.mjs` begins with what the documentation gets wrong or leaves open. If two types want the same name but aren't the same, it stops, and
the name goes into one of the lists there. `--names` prints all of them.

A new field or endpoint needs nothing but the two commands. Look at the diff: a type whose name changed is a breaking change.
