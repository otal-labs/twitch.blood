import { expect, test } from 'bun:test';
import { withLinks } from '../src/lib/docs-source';

const from = 'docs/chat.md';
const target = (link: string) => /\]\((.*)\)/.exec(withLinks(`See [it](${link}).`, from, '/base/'))![1];

test('a link that works on GitHub leads to the page here, and to GitHub for what is no page', () => {
	expect(target('api.md#files')).toBe('/base/docs/api/#files');
	expect(target('../CHANGELOG.md')).toBe('/base/changelog/');
	expect(target('../README.md')).toBe('/base/');
	expect(target('../examples/timers.blood')).toBe('https://github.com/otal-labs/twitch.blood/blob/main/examples/timers.blood');
	expect(target('decisions.md')).toBe('https://github.com/otal-labs/twitch.blood/blob/main/docs/decisions.md');
	expect(target('https://example.com/a')).toBe('https://example.com/a');
});

test('code is left alone, and a link to nothing stops the build', () => {
	const code = '```blood\nlet x = names[i](api.md)\n```\n`a[0](api.md)`';
	expect(withLinks(code, from, '/base/')).toBe(code);
	expect(() => withLinks('[it](gone.md)', from, '/base/')).toThrow('docs/chat.md links to gone.md');
});
