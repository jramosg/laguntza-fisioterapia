import { isAllowedAttachment } from '../lib/contact.ts';

// Signatures reject common renamed binaries. They are not a malware scanner.
const formats = {
	pdf: { mime: 'application/pdf', signature: [0x25, 0x50, 0x44, 0x46, 0x2d] },
	png: {
		mime: 'image/png',
		signature: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
	},
	jpg: { mime: 'image/jpeg', signature: [0xff, 0xd8, 0xff] },
	doc: {
		mime: 'application/msword',
		signature: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
	},
	docx: {
		mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
		signature: [0x50, 0x4b, 0x03, 0x04]
	}
};

const STREAM_CHUNK_SIZE = 64 * 1024;
const CONTROL_CHAR_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

async function isValidUtf8Text(file: File): Promise<boolean> {
	const decoder = new TextDecoder('utf-8', { fatal: true });
	const reader = file.stream().getReader();
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			if (!value || value.byteLength === 0) continue;
			for (
				let offset = 0;
				offset < value.byteLength;
				offset += STREAM_CHUNK_SIZE
			) {
				const slice = value.subarray(offset, offset + STREAM_CHUNK_SIZE);
				const text = decoder.decode(slice, { stream: true });
				if (CONTROL_CHAR_PATTERN.test(text)) {
					await reader.cancel();
					return false;
				}
			}
		}
		const tail = decoder.decode();
		if (CONTROL_CHAR_PATTERN.test(tail)) return false;
		return true;
	} catch {
		await reader.cancel().catch(() => {});
		return false;
	} finally {
		reader.releaseLock();
	}
}

const EOCD_SIGNATURE = 0x06054b50;
const ZIP64_EOCD_LOCATOR_SIGNATURE = 0x07064b50;
const CDFH_SIGNATURE = 0x02014b50;
const LFH_SIGNATURE = 0x04034b50;
const EOCD_MIN_LENGTH = 22;
const MAX_ZIP_COMMENT_LENGTH = 0xffff;
const CDFH_MIN_LENGTH = 46;
const LFH_MIN_LENGTH = 30;
const UTF8_FLAG = 0x0800;

const utf8FatalDecoder = new TextDecoder('utf-8', { fatal: true });
const latin1Decoder = new TextDecoder('latin1');

function decodeZipEntryName(bytes: Uint8Array, isUtf8: boolean): string | null {
	try {
		return utf8FatalDecoder.decode(bytes);
	} catch {
		if (isUtf8) return null;
		return latin1Decoder.decode(bytes);
	}
}

function hasUnsupportedExtraField(
	archive: Buffer,
	start: number,
	end: number
): boolean {
	let offset = start;
	while (offset < end) {
		if (offset + 4 > end) return true;
		const headerId = archive.readUInt16LE(offset);
		const dataSize = archive.readUInt16LE(offset + 2);
		if (headerId === 0x0001) return true;
		if (offset + 4 + dataSize > end) return true;
		offset += 4 + dataSize;
	}
	return false;
}

function readZipCentralDirectoryEntries(archive: Buffer): string[] | null {
	if (archive.length < EOCD_MIN_LENGTH) return null;

	const minEocdOffset = Math.max(
		0,
		archive.length - EOCD_MIN_LENGTH - MAX_ZIP_COMMENT_LENGTH
	);
	let eocdOffset = -1;
	for (
		let pos = archive.length - EOCD_MIN_LENGTH;
		pos >= minEocdOffset;
		pos--
	) {
		if (archive.readUInt32LE(pos) !== EOCD_SIGNATURE) continue;
		const commentLength = archive.readUInt16LE(pos + 20);
		if (pos + EOCD_MIN_LENGTH + commentLength !== archive.length) continue;
		if (eocdOffset !== -1) return null;
		eocdOffset = pos;
	}
	if (eocdOffset === -1) return null;

	if (
		eocdOffset >= 20 &&
		archive.readUInt32LE(eocdOffset - 20) === ZIP64_EOCD_LOCATOR_SIGNATURE
	) {
		return null;
	}

	const diskNumber = archive.readUInt16LE(eocdOffset + 4);
	const cdStartDisk = archive.readUInt16LE(eocdOffset + 6);
	const entriesOnDisk = archive.readUInt16LE(eocdOffset + 8);
	const totalEntries = archive.readUInt16LE(eocdOffset + 10);
	const cdSize = archive.readUInt32LE(eocdOffset + 12);
	const cdOffset = archive.readUInt32LE(eocdOffset + 16);

	if (
		diskNumber !== 0 ||
		cdStartDisk !== 0 ||
		entriesOnDisk !== totalEntries ||
		totalEntries === 0 ||
		totalEntries === 0xffff ||
		cdSize === 0xffffffff ||
		cdOffset === 0xffffffff
	) {
		return null;
	}

	if (cdOffset > eocdOffset || cdSize > eocdOffset - cdOffset) return null;
	if (cdOffset + cdSize !== eocdOffset) return null;
	if (totalEntries * CDFH_MIN_LENGTH > cdSize) return null;

	const cdEnd = cdOffset + cdSize;
	const entries: string[] = [];
	let cursor = cdOffset;

	for (let index = 0; index < totalEntries; index++) {
		if (cursor + CDFH_MIN_LENGTH > cdEnd) return null;
		if (archive.readUInt32LE(cursor) !== CDFH_SIGNATURE) return null;

		const flags = archive.readUInt16LE(cursor + 8);
		const compressedSize = archive.readUInt32LE(cursor + 20);
		const uncompressedSize = archive.readUInt32LE(cursor + 24);
		const nameLength = archive.readUInt16LE(cursor + 28);
		const extraLength = archive.readUInt16LE(cursor + 30);
		const commentLength = archive.readUInt16LE(cursor + 32);
		const diskStart = archive.readUInt16LE(cursor + 34);
		const localHeaderOffset = archive.readUInt32LE(cursor + 42);

		if (
			diskStart !== 0 ||
			nameLength === 0 ||
			compressedSize === 0xffffffff ||
			uncompressedSize === 0xffffffff ||
			localHeaderOffset === 0xffffffff
		) {
			return null;
		}

		const nameStart = cursor + CDFH_MIN_LENGTH;
		const extraStart = nameStart + nameLength;
		const commentStart = extraStart + extraLength;
		const entryEnd = commentStart + commentLength;
		if (entryEnd > cdEnd) return null;

		if (hasUnsupportedExtraField(archive, extraStart, commentStart)) {
			return null;
		}

		if (localHeaderOffset + LFH_MIN_LENGTH > cdOffset) return null;
		if (archive.readUInt32LE(localHeaderOffset) !== LFH_SIGNATURE) return null;
		const localNameLength = archive.readUInt16LE(localHeaderOffset + 26);
		const localExtraLength = archive.readUInt16LE(localHeaderOffset + 28);
		if (
			localHeaderOffset + LFH_MIN_LENGTH + localNameLength + localExtraLength >
			cdOffset
		) {
			return null;
		}

		const name = decodeZipEntryName(
			archive.subarray(nameStart, extraStart),
			Boolean(flags & UTF8_FLAG)
		);
		if (!name || name.includes('\0')) return null;

		entries.push(name);
		cursor = entryEnd;
	}

	if (cursor !== cdEnd) return null;
	return entries;
}

function isValidDocxArchive(archive: Buffer): boolean {
	const entries = readZipCentralDirectoryEntries(archive);
	if (!entries) return false;

	let hasContentTypes = false;
	let hasWordDocument = false;

	for (const entry of entries) {
		const normalized = entry.replace(/\\/g, '/').toLowerCase();
		if (normalized.startsWith('/')) return false;
		const trimmed = normalized.endsWith('/')
			? normalized.slice(0, -1)
			: normalized;
		if (!trimmed) return false;
		const segments = trimmed.split('/');
		if (
			segments.some(
				segment => segment === '' || segment === '.' || segment === '..'
			)
		) {
			return false;
		}

		if (/(^|\/)(vba|activex)/.test(normalized)) return false;
		if (
			normalized.startsWith('word/') &&
			normalized.endsWith('.bin') &&
			!normalized.startsWith('word/embeddings/')
		) {
			return false;
		}

		if (normalized === '[content_types].xml') hasContentTypes = true;
		if (normalized === 'word/document.xml') hasWordDocument = true;
	}

	return hasContentTypes && hasWordDocument;
}

export async function attachmentContentType(
	file: File
): Promise<string | undefined> {
	if (!isAllowedAttachment(file)) return;
	const extension = file.name
		.split('.')
		.at(-1)!
		.toLowerCase()
		.replace('jpeg', 'jpg');
	const declared = file.type.toLowerCase().split(';')[0].trim();
	if (extension === 'txt') {
		if (
			declared &&
			!['text/plain', 'application/octet-stream'].includes(declared)
		)
			return;
		return (await isValidUtf8Text(file)) ? 'text/plain' : undefined;
	}
	const format = formats[extension as keyof typeof formats];
	if (
		!format ||
		(declared && ![format.mime, 'application/octet-stream'].includes(declared))
	)
		return;
	const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
	if (!format.signature.every((byte, index) => bytes[index] === byte)) return;
	if (extension === 'docx') {
		// Inspect ZIP central directory filenames without decompressing untrusted data.
		const archive = Buffer.from(await file.arrayBuffer());
		if (!isValidDocxArchive(archive)) return;
	}
	return format.mime;
}
