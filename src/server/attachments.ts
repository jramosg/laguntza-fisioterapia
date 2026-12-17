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
const DOCX_CONTENT_TYPES = Buffer.from('[Content_Types].xml');
const DOCX_WORD_DOCUMENT = Buffer.from('word/document.xml');
const DOCX_VBA_PROJECT = Buffer.from('vbaProject.bin');
const DOCX_OVERLAP_BYTES =
	Math.max(
		DOCX_CONTENT_TYPES.byteLength,
		DOCX_WORD_DOCUMENT.byteLength,
		DOCX_VBA_PROJECT.byteLength
	) - 1;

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

async function isValidDocxArchive(file: File): Promise<boolean> {
	// Inspect ZIP filenames without decompressing or extracting untrusted data.
	const reader = file.stream().getReader();
	let hasContentTypes = false;
	let hasWordDocument = false;
	let overlap = Buffer.alloc(0);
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
				const window =
					overlap.byteLength > 0
						? Buffer.concat([overlap, slice])
						: Buffer.from(slice.buffer, slice.byteOffset, slice.byteLength);
				if (window.includes(DOCX_VBA_PROJECT)) {
					await reader.cancel();
					return false;
				}
				if (!hasContentTypes && window.includes(DOCX_CONTENT_TYPES)) {
					hasContentTypes = true;
				}
				if (!hasWordDocument && window.includes(DOCX_WORD_DOCUMENT)) {
					hasWordDocument = true;
				}
				overlap = Buffer.from(
					window.subarray(Math.max(0, window.byteLength - DOCX_OVERLAP_BYTES))
				);
			}
		}
		return hasContentTypes && hasWordDocument;
	} catch {
		await reader.cancel().catch(() => {});
		return false;
	} finally {
		reader.releaseLock();
	}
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
	if (extension === 'docx' && !(await isValidDocxArchive(file))) return;
	return format.mime;
}
