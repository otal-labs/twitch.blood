// Reads Twitch's reference documentation, which has a markdown copy of every page, and writes what the generator needs to
// spec.json: names, types and values, without the text around them.
//
//     node tools/gen/fetch.mjs
import { writeFileSync } from "node:fs";

const DOCS = "https://dev.twitch.tv/docs/";

async function page(path) {
  const response = await fetch(`${DOCS}${path}.md`);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.text();
}

async function pages(reference) {
  const names = [...(await page(reference)).matchAll(new RegExp(`docs/${reference}/([a-z0-9-]+)\\.md`, "g"))].map((m) => m[1]);
  return Promise.all([...new Set(names)].sort().map(async (name) => ({ name, text: await page(`${reference}/${name}`) })));
}

const notes = [];
let seen = 0;

/** Every JSON example under a heading. Some are cut short with dots, and say nothing then. */
function examples(text, slug, heading) {
  const entry = text.split(/^## /m).find((part) => part.includes(`{#${slug}}\n`)) ?? "";
  const section = entry.split(/^### /m).find((part) => part.startsWith(heading)) ?? "";
  return [...section.matchAll(/```json\n([^]*?)```/g)].flatMap((m) => {
    const whole = m[1].replace(/^\s*(\.\s*){2,}.*$|\/\/ .*$/gm, "").replace(/,(\s*[\]}])/g, "$1").replace(/}(\s*{)/g, "},$1");
    try { seen += 1; return [JSON.parse(whole)]; } catch { notes.push(`${slug}: an example isn't JSON`); return []; }
  });
}

/** Holds the documented fields against an example, which knows better about nulls and forgotten fields. */
function learn(list, value, where) {
  if (Array.isArray(value)) { for (const one of value) learn(list, one, where); return; }
  if (value === null || typeof value !== "object") return;
  for (const [name, given] of Object.entries(value)) {
    const field = list.find((one) => one.name === name);
    const here = `${where}.${name}`;
    if (!field) { notes.push(`${here}: only in the example: ${JSON.stringify(given)?.slice(0, 90)}`); continue; }
    if (given === null) { field.nullable = true; continue; }
    if (Array.isArray(given) !== !!field.list) { notes.push(`${here}: a list in only one of the two`); continue; }
    const one = Array.isArray(given) ? given[0] : given;
    if (one === undefined || one === null) continue;
    const kind = typeof one === "number" ? (Number.isInteger(one) ? "int" : "float") : typeof one === "string" ? "str" : typeof one === "boolean" ? "bool" : "object";
    const same = kind === field.type || (field.type === "time" && kind === "str") || (field.type === "float" && kind === "int") || (/map/.test(field.type) && kind === "object");
    if (!same) { notes.push(`${here}: documented as ${field.type}, ${JSON.stringify(one).slice(0, 60)} in the example`); continue; }
    if (field.type === "time" && one !== "" && !/^\d{4}-\d\d-\d\dT/.test(one)) notes.push(`${here}: isn't a time: ${one}`);
    if (field.type === "str" && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(one)) { notes.push(`${here}: is a time`); field.type = "time"; }
    if (field.values && !field.values.includes(one)) notes.push(`${here}: ${one} isn't among its values`);
    if (field.type === "map") { for (const inner of Object.values(given)) learn(field.fields ?? [], inner, here); } else if (field.type === "object") learn(field.fields ?? [], given, here);
  }
}

/** The entries of a page, each with its sections. */
function entries(text) {
  // A "#" in an example would look like a heading.
  const clean = text.replace(/^( *)```[^]*?^ *```$/gm, "");
  return clean.split(/^## /m).slice(1).flatMap((part) => {
    const head = part.match(/^(.*?) \{#([a-z0-9-]+)\}\n/);
    if (!head || head[2] === "contents") return [];
    const sections = {};
    const [intro, ...rest] = part.slice(head[0].length).split(/^### /m);
    for (const section of rest) sections[section.split("\n", 1)[0].replace(/ \{#.*/, "").trim()] = section.slice(section.indexOf("\n"));
    return [{ title: head[1], slug: head[2], intro, sections }];
  });
}

const KINDS = { String: "str", Integer: "int", Int64: "int", Float: "float", Boolean: "bool", Object: "object", "map[string]Object": "map", "map[string]string": "strmap", Session: "object", Invite: "object" };

/** The values in the list after "Possible values:" or the like. */
function listed(text) {
  const [, start] = text.match(/(?:possible|valid|supported|following|one of)[^\n]*\n+(?= *- `)([^]*)/i) ?? [];
  if (!start) return [];
  const indent = start.match(/^ */)[0];
  const found = [];
  for (const line of start.split("\n")) {
    const item = line.match(/^( *)- `([^`]*)`(?:$|:| |,)/);
    // Long lines go on without an indent, so only the items say where the list is.
    if (item?.[1] === indent) found.push(item[2].startsWith("(empty") ? "" : item[2]);
  }
  return [...new Set(found)];
}

/** `- `name` — Type, **Required**. Text`, with nested ones named by their whole path. */
function fields(section, where) {
  const root = { fields: [] };
  if (!section) return root.fields;
  const at = new Map([["", root]]);
  const lines = section.split("\n");
  const starts = lines.flatMap((line, i) => (/^ *- `[^` ]+` — (?:[A-Z]|map\[)/.test(line) ? [i] : []));
  starts.forEach((start, n) => {
    const [, path, rest] = lines[start].match(/^ *- `([^`]+)` — (.*)$/);
    const text = [rest, ...lines.slice(start + 1, starts[n + 1] ?? lines.length)].join("\n");
    const type = text.match(/^((?:map\[string\])?[A-Za-z][A-Za-z0-9]*)((?:\[\])*)((?:, (?:\*\*Required\*\*|Nullable))*)/);
    if (!type || !KINDS[type[1]]) throw new Error(`${where}: can't read the type of ${path}: ${rest.slice(0, 80)}`);
    const parts = path.split(".");
    const name = parts.pop();
    const field = { name, type: KINDS[type[1]] };
    if (type[2]) field.list = true;
    if (type[3].includes("Required")) field.required = true;
    if (type[3].includes("Nullable") || /\b(is|are|be|or) (set to )?\W*null\b/i.test(text)) field.nullable = true;
    const about = text.slice(type[0].length);
    if (field.type === "str" && !field.list && /RFC ?3339|_at$/i.test(`${about.split(/possible values/i)[0]}\n${name}`) && !/[^d]id\b/.test(name)) field.type = "time";
    if (/(more than one|multiple|each|every|up to|maximum of) [^.]*\b(ids?|names?|logins?|values?|types?|streams?|users?|videos?|clips?|languages?|parameters?)\b/i.test(about) && /for each|repeat|&/i.test(about)) field.many = true;
    const values = listed(about);
    // Where any text will do, the list is only a help.
    if (field.type === "str" && values.length > 1 && !values.some((one) => /hex|<|, /.test(one))) field.values = values;
    if (/\b(single|only one|one) (object|item|entry|element)|contains? (only )?(the|a) (single|one)/i.test(about)) field.single = true;
    const parent = at.get(parts.join("."));
    if (!parent) throw new Error(`${where}: ${path} has no parent`);
    parent.fields ??= [];
    if (parent.fields.some((one) => one.name === name)) return;
    parent.fields.push(field);
    at.set(path, field);
  });
  return root.fields;
}

const scopes = (text) => [...new Set([...text.matchAll(/\*\*([a-z]+(?::[a-z_]+)+)\*\*/g)].map((m) => m[1]))].sort();

const endpoints = (await pages("api/reference")).flatMap(({ name: group, text }) =>
  entries(text).map(({ title, slug, sections }) => {
    const [, method, path] = sections.Endpoint.match(/`([A-Z]+) https:\/\/api\.twitch\.tv\/helix(\/[^`?]*)/) ?? [];
    if (!method) throw new Error(`${slug}: no endpoint`);
    const auth = sections.Authorization;
    const response = fields(sections["Response Body"], slug);
    for (const one of examples(text, slug, "Response Example")) learn(response, one, slug);
    return {
      group, title, slug, method, path,
      user: /user access token/i.test(auth), app: /app access token/i.test(auth), jwt: /JWT/.test(auth),
      scopes: scopes(auth),
      query: fields(sections["Query Parameters"], slug),
      body: fields(sections["Request Body"], slug),
      response,
    };
  }));

const events = (await pages("eventsub/reference")).flatMap(({ name: group, text }) =>
  entries(text).map(({ title, slug, sections }) => {
    const [, type] = sections.Subscription.match(/Type: `([^`]+)`/);
    const [, version] = sections.Subscription.match(/Version: `([^`]+)`/);
    const [, transports] = sections.Subscription.match(/Transports: (.*)/);
    const request = fields(sections["Subscription Request Body"], slug);
    const payload = fields(sections["Event Payload"], slug);
    for (const one of examples(text, slug, "Event Payload Example")) learn(payload, one, slug);
    return {
      group, title, slug, type, version, transports: transports.split(", "),
      scopes: scopes(sections.Authorization),
      condition: request.find((one) => one.name === "condition")?.fields ?? [],
      payload: payload.filter((one) => one.name !== "subscription"),
    };
  }));

const table = await page("authentication/scopes");
const all = [...new Set([...table.matchAll(/^- `([a-z]+(?::[a-z_]+)+)` —/gm)].map((m) => m[1]))].sort();
if (endpoints.length < 100 || events.length < 60 || all.length < 50) throw new Error(`only ${endpoints.length} endpoints, ${events.length} events and ${all.length} scopes, ${seen} examples`);
writeFileSync(new URL("spec.json", import.meta.url), `${JSON.stringify({ endpoints, events, scopes: all }, null, 1)}\n`);
for (const note of new Set(notes)) console.log(note);
console.log(`${endpoints.length} endpoints, ${events.length} events, ${all.length} scopes, ${seen} examples`);
