import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const packageJson = JSON.parse(
	readFileSync(new URL('../package.json', import.meta.url), 'utf8')
);
const siteMotionSource = readFileSync(
	new URL('../src/components/core/SiteMotion.astro', import.meta.url),
	'utf8'
);
const readmeSource = readFileSync(
	new URL('../README.md', import.meta.url),
	'utf8'
);
const editorialCssSource = readFileSync(
	new URL('../src/styles/editorial.css', import.meta.url),
	'utf8'
);
const scriptMatch = siteMotionSource.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, 'SiteMotion.astro should contain a <script> block');
const motionScript = stripTypeScriptTypes(scriptMatch[1]);

function createClassList(onWrite) {
	const set = new Set();
	return {
		add(...classes) {
			onWrite('classList.add');
			for (const name of classes) set.add(name);
		},
		remove(...classes) {
			onWrite('classList.remove');
			for (const name of classes) set.delete(name);
		},
		contains(name) {
			return set.has(name);
		}
	};
}

function createElement({ top = 0, height = 100, image = null, log = [] } = {}) {
	const target = new EventTarget();
	const styleBacking = { transform: '' };
	const style = new Proxy(styleBacking, {
		set(obj, prop, value) {
			log.push(`write:style.${String(prop)}`);
			obj[prop] = value;
			return true;
		}
	});
	const el = Object.assign(target, {
		classList: createClassList(op => log.push(`write:${op}`)),
		style,
		getBoundingClientRect() {
			log.push('read:getBoundingClientRect');
			return { top, bottom: top + height, height };
		},
		contains(node) {
			return node === el || (image !== null && node === image);
		},
		querySelector(selector) {
			return selector === 'img' ? image : null;
		}
	});
	return el;
}

function createEnvironment({
	revealElements = [],
	parallaxFrames = [],
	hasProgressBar = true,
	innerHeight = 1000,
	scrollHeight = 3000,
	scrollY = 0,
	reducedMotion = false,
	desktopParallax = true,
	supportsScrollTimeline = true,
	supportsViewTimeline = true,
	activeElement = null
} = {}) {
	const log = [];
	const observers = [];
	const rafQueue = new Map();
	const timers = new Map();
	let nextRafId = 1;
	let nextTimerId = 1;
	let windowScrollListeners = 0;

	const progressBar = hasProgressBar ? createElement({ log }) : null;
	const reducedMedia = Object.assign(new EventTarget(), {
		matches: reducedMotion
	});
	const desktopMedia = Object.assign(new EventTarget(), {
		matches: desktopParallax
	});

	class MockIntersectionObserver {
		constructor(callback, options) {
			this.callback = callback;
			this.options = options;
			this.observed = new Set();
			this.disconnected = false;
			observers.push(this);
		}
		observe(el) {
			this.observed.add(el);
		}
		unobserve(el) {
			this.observed.delete(el);
		}
		disconnect() {
			this.disconnected = true;
			this.observed.clear();
		}
		trigger(entries) {
			this.callback(entries, this);
		}
	}

	const document = Object.assign(new EventTarget(), {
		activeElement,
		documentElement: { scrollHeight },
		querySelector(selector) {
			if (selector === '.ed-page-progress') return progressBar;
			return null;
		},
		querySelectorAll(selector) {
			if (selector.includes('.ed-reveal')) return revealElements;
			if (selector === '[data-parallax]') return parallaxFrames;
			return [];
		}
	});

	const rawWindow = new EventTarget();
	const origAdd = rawWindow.addEventListener.bind(rawWindow);
	const origRemove = rawWindow.removeEventListener.bind(rawWindow);

	const window = Object.assign(rawWindow, {
		innerHeight,
		scrollY,
		addEventListener(type, listener, options) {
			if (type === 'scroll') windowScrollListeners++;
			return origAdd(type, listener, options);
		},
		removeEventListener(type, listener, options) {
			if (type === 'scroll') windowScrollListeners--;
			return origRemove(type, listener, options);
		},
		matchMedia(query) {
			if (query.includes('prefers-reduced-motion')) return reducedMedia;
			return desktopMedia;
		},
		requestAnimationFrame(cb) {
			const id = nextRafId++;
			rafQueue.set(id, cb);
			return id;
		},
		cancelAnimationFrame(id) {
			rafQueue.delete(id);
		},
		setTimeout(cb, ms) {
			const id = nextTimerId++;
			timers.set(id, { cb, ms });
			return id;
		},
		clearTimeout(id) {
			timers.delete(id);
		}
	});

	const CSS = {
		supports(prop, value) {
			if (prop !== 'animation-timeline') return false;
			if (value === 'scroll()') return supportsScrollTimeline;
			if (value === 'view()') return supportsViewTimeline;
			return false;
		}
	};

	runInNewContext(motionScript, {
		window,
		document,
		CSS,
		IntersectionObserver: MockIntersectionObserver,
		Event,
		EventTarget,
		Set,
		Map,
		Array,
		Math
	});

	return {
		log,
		observers,
		progressBar,
		reducedMedia,
		desktopMedia,
		document,
		window,
		get scrollListenerCount() {
			return windowScrollListeners;
		},
		flushRaf() {
			const pending = Array.from(rafQueue.entries());
			rafQueue.clear();
			for (const [, cb] of pending) cb(16);
		},
		flushTimers() {
			const pending = Array.from(timers.entries());
			timers.clear();
			for (const [, entry] of pending) entry.cb();
		}
	};
}

test('gsap is removed from package.json, SiteMotion.astro, and README.md', () => {
	assert.equal(packageJson.dependencies?.gsap, undefined);
	assert.equal(packageJson.devDependencies?.gsap, undefined);
	assert.doesNotMatch(siteMotionSource, /\bgsap\b|ScrollTrigger/i);
	assert.doesNotMatch(readmeSource, /\bgsap\b|ScrollTrigger/i);
	assert.match(
		editorialCssSource,
		/@supports \(animation-timeline: view\(\)\)[\s\S]*?\[data-parallax\]\s*\{[^}]*overflow:\s*clip;/
	);
});

test('reveal setup batches all getBoundingClientRect reads before any class or style writes', () => {
	const log = [];
	const aboveFold = createElement({ top: 200, log });
	const focused = createElement({ top: 1400, log });
	const below1 = createElement({ top: 1100, log });
	const below2 = createElement({ top: 1500, log });
	const below3 = createElement({ top: 1900, log });

	const env = createEnvironment({
		revealElements: [aboveFold, focused, below1, below2, below3],
		activeElement: focused,
		innerHeight: 1000
	});

	env.document.dispatchEvent(new Event('astro:page-load'));

	const lastRead = log.lastIndexOf('read:getBoundingClientRect');
	const firstWrite = log.findIndex(entry => entry.startsWith('write:'));
	assert.equal(
		log.filter(entry => entry === 'read:getBoundingClientRect').length,
		5
	);
	assert.ok(firstWrite > lastRead, `Expected all reads before writes: ${log}`);

	assert.equal(aboveFold.classList.contains('ed-reveal-pending'), false);
	assert.equal(focused.classList.contains('ed-reveal-pending'), false);
	assert.equal(below1.classList.contains('ed-reveal-pending'), true);
	assert.equal(below2.classList.contains('ed-reveal-pending'), true);
	assert.equal(below3.classList.contains('ed-reveal-pending'), true);

	assert.equal(env.observers.length, 1);
	assert.equal(env.observers[0].options.rootMargin, '0px 0px -6% 0px');

	// Intersecting reveals, unobserves, and clears temporary classes after transitionend
	env.observers[0].trigger([
		{
			target: below1,
			isIntersecting: true,
			boundingClientRect: { top: 800 }
		}
	]);
	assert.equal(below1.classList.contains('ed-reveal-pending'), false);
	assert.equal(below1.classList.contains('ed-reveal-active'), true);
	assert.equal(env.observers[0].observed.has(below1), false);

	below1.dispatchEvent(new Event('transitionend'));
	assert.equal(below1.classList.contains('ed-reveal-active'), false);

	// Keyboard focus reveals a pending below-the-fold element immediately
	const focusEvent = new Event('focusin');
	Object.defineProperty(focusEvent, 'target', { value: below2 });
	env.document.dispatchEvent(focusEvent);
	assert.equal(below2.classList.contains('ed-reveal-pending'), false);
	assert.equal(below2.classList.contains('ed-reveal-active'), true);
});

test('routes with zero reveal and parallax targets create zero observers and zero parallax listeners', () => {
	const env = createEnvironment({
		revealElements: [],
		parallaxFrames: [],
		supportsScrollTimeline: true,
		supportsViewTimeline: false
	});

	env.document.dispatchEvent(new Event('astro:page-load'));

	assert.equal(env.observers.length, 0);
	assert.equal(env.scrollListenerCount, 0);
});

test('toggling prefers-reduced-motion and astro:before-swap cleanly tear down observers, listeners, and classes', () => {
	const below = createElement({ top: 1200 });
	const image = createElement();
	const frame = createElement({ top: 300, height: 400, image });

	const env = createEnvironment({
		revealElements: [below],
		parallaxFrames: [frame],
		supportsScrollTimeline: false,
		supportsViewTimeline: false
	});

	env.document.dispatchEvent(new Event('astro:page-load'));
	assert.equal(below.classList.contains('ed-reveal-pending'), true);
	assert.equal(env.observers.length, 2);
	assert.equal(env.scrollListenerCount, 2);

	env.reducedMedia.matches = true;
	env.reducedMedia.dispatchEvent(new Event('change'));

	assert.equal(below.classList.contains('ed-reveal-pending'), false);
	assert.equal(below.classList.contains('ed-reveal-active'), false);
	assert.equal(
		env.observers.every(obs => obs.disconnected),
		true
	);
	assert.equal(env.scrollListenerCount, 0);
	assert.equal(env.progressBar.style.transform, '');
	assert.equal(image.style.transform, '');

	// Re-enabling motion and then swapping pages cleans up without errors
	env.reducedMedia.matches = false;
	env.reducedMedia.dispatchEvent(new Event('change'));
	assert.equal(below.classList.contains('ed-reveal-pending'), true);

	env.document.dispatchEvent(new Event('astro:before-swap'));
	assert.equal(below.classList.contains('ed-reveal-pending'), false);
	assert.equal(env.scrollListenerCount, 0);
});

test('scroll progress and desktop parallax rAF fallbacks update transforms and respect mobile viewports', () => {
	const image = createElement();
	const frame = createElement({ top: 300, height: 400, image });

	const desktopEnv = createEnvironment({
		parallaxFrames: [frame],
		supportsScrollTimeline: false,
		supportsViewTimeline: false,
		desktopParallax: true,
		innerHeight: 1000,
		scrollHeight: 3000,
		scrollY: 1000
	});

	desktopEnv.document.dispatchEvent(new Event('astro:page-load'));
	desktopEnv.flushRaf();
	assert.equal(desktopEnv.progressBar.style.transform, 'scaleX(0.5)');

	// Trigger parallax frame intersection and flush rAF
	assert.equal(desktopEnv.observers.length, 1);
	desktopEnv.observers[0].trigger([{ target: frame, isIntersecting: true }]);
	desktopEnv.flushRaf();
	assert.match(
		image.style.transform,
		/^translate3d\(0, 0\.000%, 0\) scale\(1\.1\)$/
	);

	// Mobile/touch viewport skips parallax observer completely
	const mobileImage = createElement();
	const mobileFrame = createElement({
		top: 300,
		height: 400,
		image: mobileImage
	});
	const mobileEnv = createEnvironment({
		parallaxFrames: [mobileFrame],
		supportsScrollTimeline: true,
		supportsViewTimeline: false,
		desktopParallax: false
	});
	mobileEnv.document.dispatchEvent(new Event('astro:page-load'));
	assert.equal(mobileEnv.observers.length, 0);
	assert.equal(mobileEnv.scrollListenerCount, 0);
	assert.equal(mobileImage.style.transform, '');
});
