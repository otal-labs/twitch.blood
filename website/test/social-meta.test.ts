import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { previewImage, socialMeta } from '../src/lib/social-meta';

const tags = socialMeta({ title: 'Changelog · twitch.blood', description: 'What changed.', url: new URL('https://example.com/twitch.blood/changelog/'), type: 'website', image: '/twitch.blood/_astro/social-preview.Ab12Cd34.png' });
const content = (key: string) => tags.find((tag) => ('property' in tag ? tag.property : tag.name) === key)?.content;

test('a page carries the tags X and the other link unfurlers build a large card from', () => {
	expect(content('twitter:card')).toBe('summary_large_image');
	expect(content('og:url')).toBe('https://example.com/twitch.blood/changelog/');
	expect(content('og:site_name')).toBe('twitch.blood');
	expect(content('og:image')).toBe('https://example.com/twitch.blood/_astro/social-preview.Ab12Cd34.png');
	expect(content('twitter:image')).toBe(content('og:image'));
	expect(content('twitter:title')).toBe('Changelog · twitch.blood');
	expect(content('twitter:description')).toBe('What changed.');
});

test('the preview image is a PNG at the size the tags declare and under the 5MB X accepts', () => {
	const png = readFileSync(new URL('../src/assets/social-preview.png', import.meta.url));

	expect(png.subarray(1, 4).toString()).toBe('PNG');
	expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([previewImage.width, previewImage.height]);
	expect(png.length).toBeLessThan(5 * 1024 * 1024);
});
