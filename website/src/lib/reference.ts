// The reference: which source files make up which page, and each page as Markdown. The build stops if a file with public
// items is neither on a page nor in INTERNAL, so a new one can't be forgotten.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import GithubSlugger from 'github-slugger';
import { publicItems, type Item } from './blood-source';

interface Source {
	path: string;
	// The rest of the file is public only for other parts of the library.
	only?: string[];
}

interface PageSpec {
	id: string;
	title: string;
	description: string;
	sources: (string | Source)[];
}

interface Section {
	title: string;
	pages: PageSpec[];
}

export interface ReferencePage {
	id: string;
	title: string;
	description: string;
	body: string;
}

const spec = (id: string, title: string, description: string, sources: PageSpec['sources']): PageSpec => ({ id, title, description, sources });
const only = (path: string, ...names: string[]): Source => ({ path, only: names });

const sections: Section[] = [
	{
		title: 'Library',
		pages: [
			spec('running', 'Running a bot', 'The functions that run a bot, its settings, and what its handler gets.', ['bot/run', 'bot/settings', 'bot/update', 'bot/bot', 'bot/log']),
			spec('commands', 'Commands', 'The derives for commands and choices, and the types an argument can have.', ['bot/commands', only('bot/derive', 'CommandAttrs')]),
			spec('context', 'Context', 'Answering a chat message, and checking who wrote it.', ['bot/context']),
			spec('testing', 'Testing', "Made-up messages for a bot's tests.", ['bot/testing']),
			spec('event-kinds', 'Events and topics', 'Every kind of event, and what to subscribe to.', ['eventsub/generated/kinds']),
			spec('eventsub', 'EventSub', 'Webhooks, and subscriptions made by hand.', [only('eventsub/webhook', 'Endpoint', 'is_from_twitch'), 'eventsub/subscribe', only('eventsub/listener', 'Inbox', 'listen'), only('eventsub/message', 'News')]),
			spec('requests', 'Requests', 'What sends requests to Twitch, pages, and requests of your own.', ['helix/service', 'helix/layer', 'helix/request', 'helix/pages', 'core/page']),
			spec('signing-in', 'Signing in', 'Tokens for users, applications and extensions.', ['auth/sign_in', 'auth/token', 'auth/oauth', 'auth/extension']),
			spec('scopes', 'Scopes', 'What a user can allow an application to do.', ['auth/generated/scope']),
			spec('irc', 'IRC', "Reading any channel's chat without an account.", ['irc/read', 'irc/message']),
			spec('basics', 'Times and errors', 'The types every part of the library uses.', ['core/timestamp', 'core/error', 'core/secret', 'core/raw_json', 'core/decode']),
		],
	},
	{
		title: 'Endpoints',
		pages: [
			spec('api-ads', 'Ads', 'Commercials and the ad schedule.', ['helix/generated/ads']),
			spec('api-analytics', 'Analytics', 'Reports on extensions and games.', ['helix/generated/analytics']),
			spec('api-bits', 'Bits', 'Cheermotes, the leaderboard, custom power-ups and extension products.', ['helix/generated/bits']),
			spec('api-ccls', 'Content labels', 'The labels for what a stream shows.', ['helix/generated/ccls']),
			spec('api-channel-points', 'Channel points', 'Custom rewards and their redemptions.', ['helix/generated/channel_points']),
			spec('api-channels', 'Channels', "A channel's title and category, its editors, followers and VIPs.", ['helix/generated/channels']),
			spec('api-charity', 'Charity', 'Charity campaigns and donations.', ['helix/generated/charity']),
			spec('api-chat', 'Chat', 'Messages, announcements, emotes, badges, pins and settings of a chat.', ['helix/generated/chat']),
			spec('api-clips', 'Clips', 'Making, finding and downloading clips.', ['helix/generated/clips']),
			spec('api-conduits', 'Conduits', 'Conduits and their shards.', ['helix/generated/conduits']),
			spec('api-entitlements', 'Drops', 'Who has got a drop.', ['helix/generated/entitlements']),
			spec('api-eventsub', 'EventSub subscriptions', 'The subscriptions behind the events.', ['helix/generated/eventsub']),
			spec('api-extensions', 'Extensions', 'Configuration, secrets, messages and products of extensions.', ['helix/generated/extensions']),
			spec('api-games', 'Games', 'Categories and how popular they are.', ['helix/generated/games']),
			spec('api-goals', 'Goals', 'What a broadcaster wants to reach.', ['helix/generated/goals']),
			spec('api-guest-star', 'Guest Star', 'Sessions with guests, their slots and invites.', ['helix/generated/guest_star']),
			spec('api-hype-train', 'Hype Train', 'The hype train of a channel.', ['helix/generated/hype_train']),
			spec('api-moderation', 'Moderation', 'Bans, blocked terms, AutoMod, moderators, warnings and Shield Mode.', ['helix/generated/moderation']),
			spec('api-polls', 'Polls', 'Starting, reading and ending polls.', ['helix/generated/polls']),
			spec('api-predictions', 'Predictions', 'Starting, reading and ending predictions.', ['helix/generated/predictions']),
			spec('api-raids', 'Raids', 'Starting and cancelling a raid.', ['helix/generated/raids']),
			spec('api-schedule', 'Schedule', 'When a channel plans to stream.', ['helix/generated/schedule']),
			spec('api-search', 'Search', 'Finding categories and channels.', ['helix/generated/search']),
			spec('api-streams', 'Streams', 'Who is live, markers and the stream key.', ['helix/generated/streams']),
			spec('api-subscriptions', 'Subscriptions', 'Who has subscribed to a channel.', ['helix/generated/subscriptions']),
			spec('api-teams', 'Teams', 'Teams and their members.', ['helix/generated/teams']),
			spec('api-users', 'Users', 'Users, blocks, permissions and installed extensions.', ['helix/generated/users']),
			spec('api-videos', 'Videos', 'Reading and deleting videos.', ['helix/generated/videos']),
			spec('api-whispers', 'Whispers', 'Sending a whisper.', ['helix/generated/whispers']),
		],
	},
	{
		title: 'Events',
		pages: [
			spec('events-automod', 'AutoMod', 'Held messages, and changes of its settings and terms.', ['eventsub/generated/automod']),
			spec('events-channel', 'Channel', 'Follows, raids, subscriptions, cheers, shoutouts and VIPs.', ['eventsub/generated/channel']),
			spec('events-channel-moderation', 'Moderation', 'Bans, moderator actions, warnings and Shield Mode.', ['eventsub/generated/channel_moderation']),
			spec('events-channel-points', 'Channel points', 'Rewards and their redemptions.', ['eventsub/generated/channel_points']),
			spec('events-charity', 'Charity', 'Charity campaigns and donations.', ['eventsub/generated/charity']),
			spec('events-chat', 'Chat', 'Messages, notices, deletions and shared chats.', ['eventsub/generated/chat']),
			spec('events-conduit', 'Conduit', 'A shard that stops working.', ['eventsub/generated/conduit']),
			spec('events-drop', 'Drops', 'A drop somebody has got.', ['eventsub/generated/drop']),
			spec('events-extension', 'Extension', 'Bits spent in an extension.', ['eventsub/generated/extension']),
			spec('events-goal', 'Goals', 'A goal that begins, moves or ends.', ['eventsub/generated/goal']),
			spec('events-guest-star', 'Guest Star', 'Sessions, guests and settings.', ['eventsub/generated/guest_star']),
			spec('events-hype-train', 'Hype Train', 'A hype train that begins, moves or ends.', ['eventsub/generated/hype_train']),
			spec('events-poll', 'Polls', 'A poll that begins, gets votes or ends.', ['eventsub/generated/poll']),
			spec('events-prediction', 'Predictions', 'A prediction that begins, moves, locks or ends.', ['eventsub/generated/prediction']),
			spec('events-stream', 'Stream', 'A channel that goes live or offline.', ['eventsub/generated/stream']),
			spec('events-user', 'Users', 'Permissions, changes of an account, and whispers.', ['eventsub/generated/user']),
		],
	},
];

// Public in Blood, because the library's parts are namespaces of one package, but not made for bots.
const INTERNAL = [
	'bot/call', 'bot/conduct', 'bot/cooldowns', 'bot/dispatch', 'bot/pace', 'bot/prepare', 'bot/queue', 'bot/text',
	'eventsub/session', 'helix/limiter', 'helix/live', 'ws/',
];

const isType = (item: Item) => !['fn', 'const'].includes(item.kind);
const ownerOf = (item: Item) => (item.name.includes('.') ? item.name.slice(0, item.name.lastIndexOf('.')) : undefined);
const qualified = (item: Item) => `${item.namespace}.${item.name}`;

interface Entry extends Item {
	path: string;
}

interface Heading {
	title: string;
	depth: 2 | 3;
	entries: Entry[];
}

// Each function, with the types only it uses. The others come at the end.
function endpointHeadings(entries: Entry[]): Heading[] {
	const functions = entries.filter((entry) => entry.kind === 'fn');
	const types = entries.filter((entry) => entry.kind !== 'fn');
	const shared = types.filter((entry) => functions.filter((fn) => uses(fn, entry)).length !== 1);
	return [
		...functions.map((fn): Heading => ({ title: fn.name, depth: 2, entries: [fn, ...types.filter((entry) => !shared.includes(entry) && uses(fn, entry))] })),
		...shared.map((entry): Heading => ({ title: entry.name, depth: 2, entries: [entry] })),
	];
}

const uses = (fn: Entry, type: Entry) => new RegExp(`\\b${type.name}\\b`).test(fn.code);

// Each type, then what belongs to it: constants together, functions one by one.
function libraryHeadings(entries: Entry[]): Heading[] {
	const names = new Set(entries.map(qualified));
	const isPart = (entry: Entry) => ownerOf(entry) !== undefined && names.has(`${entry.namespace}.${ownerOf(entry)}`);
	return entries
		.filter((entry) => !isPart(entry))
		.flatMap((entry) => {
			const parts = entries.filter((part) => part.namespace === entry.namespace && ownerOf(part) === entry.name);
			const constants = parts.filter((part) => part.kind === 'const');
			return [
				{ title: entry.name, depth: 2, entries: [entry, ...constants] } satisfies Heading,
				...parts.filter((part) => part.kind !== 'const').map((part): Heading => ({ title: part.name, depth: 3, entries: [part] })),
			];
		});
}

// Doc comments are Markdown, but a `<` outside code would start HTML, unless it's around an address.
const prose = (doc: string) =>
	doc
		.split(/(`[^`]*`)/)
		.map((part, index) => (index % 2 ? part : part.replace(/<(?!https?:)/g, '&lt;')))
		.join('');

const commented = (entry: Entry) => [...(entry.doc ? entry.doc.split('\n').map((line) => `/// ${line}`.trimEnd()) : []), entry.code].join('\n');

function headingMarkdown({ title, depth, entries: [first, ...more] }: Heading) {
	const lines = [`${'#'.repeat(depth)} ${title}`];
	if (!first) return lines[0];
	if (first.doc) lines.push(prose(first.doc));
	const sameKind = more.every((entry) => entry.kind === 'const');
	const code = [first.code, ...(more.length > 0 ? ['', more.map(commented).join(sameKind ? '\n' : '\n\n')] : [])].join('\n');
	lines.push(`\`\`\`blood namespace=${first.namespace} source=twitch/${first.path}.blood#L${first.line}\n${code}\n\`\`\``);
	return lines.join('\n\n');
}

export interface Reference {
	sections: { title: string; pages: { id: string; title: string }[] }[];
	pages: ReferencePage[];
	// The page and anchor of each public item, by its full name.
	anchors: Map<string, string>;
}

let built: Reference | undefined;

export function reference(root: string): Reference {
	return (built ??= build(join(root, 'twitch')));
}

function build(directory: string): Reference {
	const read = (path: string) => publicItems(readFileSync(join(directory, `${path}.blood`), 'utf8'))
			// Every generated list of values has these two, and they say nothing new.
			.filter((item) => !(path.includes('/generated/') && /\.(as|from)_str$/.test(item.name)))
			.map((item): Entry => ({ ...item, path }));
	const pages: ReferencePage[] = [];
	const anchors = new Map<string, string>();
	const listed = new Set<string>();

	for (const section of sections) {
		for (const page of section.pages) {
			const entries = page.sources.flatMap((source) => {
				const { path, only: names } = typeof source === 'string' ? { path: source } : source;
				listed.add(path);
				const items = read(path);
				const missing = names?.filter((name) => !items.some((item) => item.name === name)) ?? [];
				if (missing.length > 0) throw new Error(`src/lib/reference.ts names ${missing.join(', ')}, which twitch/${path}.blood doesn't have`);
				return names ? items.filter((item) => names.includes(item.name)) : items;
			});
			const headings = section.title === 'Endpoints' ? endpointHeadings(entries) : libraryHeadings(section.title === 'Events' ? entries.toSorted((a, b) => Number(isType(b)) - Number(isType(a)) || a.name.localeCompare(b.name)) : entries);
			const id = `docs/reference/${page.id}`;
			const slugger = new GithubSlugger();
			for (const heading of headings) {
				const slug = slugger.slug(heading.title);
				for (const entry of heading.entries) anchors.set(qualified(entry), `${id}/#${slug}`);
			}
			pages.push({ id, title: page.title, description: page.description, body: headings.map(headingMarkdown).join('\n\n') });
		}
	}

	const forgotten = readdirSync(directory, { recursive: true, encoding: 'utf8' })
		.map((file) => relative(directory, join(directory, file)).split(sep).join('/'))
		.filter((file) => file.endsWith('.blood') && !/(_tests|package)\.blood$/.test(file))
		.map((file) => file.replace(/\.blood$/, ''))
		.filter((path) => !listed.has(path) && !INTERNAL.some((internal) => (internal.endsWith('/') ? path.startsWith(internal) : path === internal)) && read(path).length > 0);
	if (forgotten.length > 0) throw new Error(`src/lib/reference.ts has no page for twitch/${forgotten.join(', twitch/')}. Add them to one, or to INTERNAL`);

	return { sections: sections.map((section) => ({ title: section.title, pages: section.pages.map((page) => ({ id: `docs/reference/${page.id}`, title: page.title })) })), pages, anchors };
}
