import { expect, test } from 'bun:test';
import { typeLinks } from '../src/lib/code-links';

const anchors = new Map([
	['twitch.Timestamp', 'basics/#timestamp'],
	['twitch.Config', 'running/#config'],
	['twitch.helix.Config', 'requests/#config'],
	['twitch.helix.Page', 'requests/#page'],
]);
const linked = (code: string, namespace: string) => typeLinks(code, namespace, anchors).map(({ start, end, target }) => [code.slice(start, end), target]);

test('a name means the nearest one: its own namespace before the one around it', () => {
	expect(linked('pub fn send(config: Config, at: Timestamp, pages: Vec<helix.Page>)', 'twitch.helix')).toEqual([
		['Config', 'requests/#config'],
		['Timestamp', 'basics/#timestamp'],
		['helix.Page', 'requests/#page'],
	]);
	expect(linked('pub fn run(config: Config)', 'twitch')).toEqual([['Config', 'running/#config']]);
});

test('what is being declared, a variant and a comment are not links', () => {
	expect(linked('pub struct Config {\n    /// A Timestamp.\n    pub at: twitch.Timestamp,\n}', 'twitch')).toEqual([['twitch.Timestamp', 'basics/#timestamp']]);
	expect(linked('pub enum Value {\n    Timestamp(Timestamp),\n}', 'twitch')).toEqual([['Timestamp', 'basics/#timestamp']]);
});
