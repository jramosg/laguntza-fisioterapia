import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const rootDir = fileURLToPath(new URL('..', import.meta.url));
const packageJson = JSON.parse(
	readFileSync(join(rootDir, 'package.json'), 'utf8')
);
const astroConfigSource = readFileSync(
	join(rootDir, 'astro.config.mjs'),
	'utf8'
);

function installedIconifyPacks() {
	const deps = {
		...packageJson.dependencies,
		...packageJson.devDependencies
	};
	return Object.keys(deps)
		.filter(name => name.startsWith('@iconify-json/'))
		.map(name => name.slice('@iconify-json/'.length))
		.sort();
}

function parseIconOptions(source) {
	const match = /\bicon\s*\(/.exec(source);
	assert.ok(match, 'Expected astro.config.mjs to call icon(...)');
	const start = match.index + match[0].length;
	let depth = 1;
	let quote = null;
	let escaped = false;
	let end = -1;
	for (let i = start; i < source.length; i++) {
		const ch = source[i];
		if (quote) {
			if (escaped) {
				escaped = false;
			} else if (ch === '\\') {
				escaped = true;
			} else if (ch === quote) {
				quote = null;
			}
			continue;
		}
		if (ch === "'" || ch === '"' || ch === '`') {
			quote = ch;
		} else if (ch === '(') {
			depth++;
		} else if (ch === ')') {
			depth--;
			if (depth === 0) {
				end = i;
				break;
			}
		}
	}
	assert.ok(end !== -1, 'Could not find closing parenthesis for icon(...)');
	const argSource = source.slice(start, end).trim();
	assert.ok(
		argSource.length > 0,
		'icon() in astro.config.mjs must pass an explicit { include } allowlist'
	);
	return runInNewContext(`(${argSource})`);
}

function walkSourceFiles(dir) {
	const files = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const fullPath = join(dir, entry.name);
		if (entry.isDirectory()) {
			files.push(...walkSourceFiles(fullPath));
		} else if (/\.(astro|ts|tsx|js|mjs|jsx)$/.test(entry.name)) {
			files.push(fullPath);
		}
	}
	return files;
}

function collectReferencedIcons(packs) {
	const packPattern = packs
		.map(pack => pack.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
		.join('|');
	const quotedIconRe = new RegExp(
		`(['"\`])(${packPattern}):([a-z0-9-]+)\\1`,
		'g'
	);
	const literalTagIconRe =
		/<Icon\b[^>]*\bname=(['"])([a-z0-9-]+):([a-z0-9-]+)\1/g;

	const referenced = new Map();
	for (const file of walkSourceFiles(join(rootDir, 'src'))) {
		const content = readFileSync(file, 'utf8');
		for (const regex of [quotedIconRe, literalTagIconRe]) {
			for (const match of content.matchAll(regex)) {
				const pack = match[2];
				const iconName = match[3];
				if (!referenced.has(pack)) referenced.set(pack, new Set());
				referenced.get(pack).add(iconName);
			}
		}
	}
	return referenced;
}

test('every installed @iconify-json/* pack has an explicit non-wildcard allowlist in astro.config.mjs', () => {
	const packs = installedIconifyPacks();
	assert.ok(packs.length > 0, 'Expected at least one @iconify-json/* package');

	const options = parseIconOptions(astroConfigSource);
	assert.equal(
		typeof options?.include,
		'object',
		'astro.config.mjs icon() must configure an include object'
	);

	for (const pack of packs) {
		const list = options.include[pack];
		assert.ok(
			Array.isArray(list),
			`Expected an explicit array for "${pack}" in astro.config.mjs icon({ include })`
		);
		assert.ok(
			list.length > 0,
			`Expected at least one allowed icon for "${pack}" in astro.config.mjs`
		);
		for (const entry of list) {
			assert.equal(
				typeof entry,
				'string',
				`Expected string icon names in include.${pack}`
			);
			assert.ok(
				!entry.includes('*'),
				`Wildcard "${entry}" is forbidden in astro.config.mjs icon({ include.${pack} })`
			);
		}
		assert.equal(
			new Set(list).size,
			list.length,
			`Duplicate icon names found in astro.config.mjs icon({ include.${pack} })`
		);
	}
});

test('every static and array-driven Iconify icon in src/ matches the astro.config.mjs allowlist', () => {
	const packs = installedIconifyPacks();
	const { include } = parseIconOptions(astroConfigSource);
	const referenced = collectReferencedIcons(packs);

	for (const [pack, icons] of referenced.entries()) {
		const allowed = new Set(include[pack] ?? []);
		for (const iconName of icons) {
			assert.ok(
				allowed.has(iconName),
				`Icon "${pack}:${iconName}" is used in src/ but missing from astro.config.mjs icon({ include.${pack} })`
			);
		}
	}

	for (const [pack, list] of Object.entries(include)) {
		const used = referenced.get(pack) ?? new Set();
		for (const iconName of list) {
			assert.ok(
				used.has(iconName),
				`Icon "${pack}:${iconName}" is listed in astro.config.mjs icon({ include.${pack} }) but unused in src/`
			);
		}
	}
});
