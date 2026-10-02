import manifest from "../../public/sfx/manifest.json";

type SoundName = keyof typeof manifest.sounds | "wood_tap";

let ctx: AudioContext | null = null;
let enabled = true;
const buffers = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<AudioBuffer | null>>();

function canPlayOgg() {
	if (typeof document === "undefined") return true;
	return document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"') !== "";
}

function fileFor(name: string) {
	const s = (manifest.sounds as Record<string, { file: string; fallback?: string }>)[name];
	if (!s) return null;
	return `${manifest.basePath}${canPlayOgg() || !s.fallback ? s.file : s.fallback}`;
}

function ensureCtx() {
	if (!ctx && typeof window !== "undefined") {
		const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
		ctx = new AC();
	}
	if (ctx?.state === "suspended") void ctx.resume();
	return ctx;
}

function load(name: string) {
	const c = ensureCtx();
	const url = fileFor(name);
	if (!c || !url) return Promise.resolve(null);
	let p = loading.get(name);
	if (!p) {
		p = fetch(url)
			.then((r) => r.arrayBuffer())
			.then((b) => c.decodeAudioData(b))
			.then((buf) => {
				buffers.set(name, buf);
				return buf;
			})
			.catch(() => null);
		loading.set(name, p);
	}
	return p;
}

export function setSoundEnabled(on: boolean) {
	enabled = on;
}

export function soundEnabled() {
	return enabled;
}

/** Preload everything after the first user gesture (mobile unlock). */
export function unlockAudio() {
	ensureCtx();
	for (const name of Object.keys(manifest.sounds)) void load(name);
}

export function play(name: SoundName, opts: { volume?: number; rate?: number } = {}) {
	if (!enabled) return;
	let key: string = name;
	if (name === "wood_tap") key = `wood_tap_${1 + Math.floor(Math.random() * 3)}`;
	const c = ensureCtx();
	if (!c) return;
	const meta = (manifest.sounds as Record<string, { volume: number }>)[key];
	const go = (buf: AudioBuffer | null) => {
		if (!buf) return;
		const src = c.createBufferSource();
		src.buffer = buf;
		src.playbackRate.value = opts.rate ?? 1;
		const gain = c.createGain();
		gain.gain.value = (opts.volume ?? 1) * (meta?.volume ?? 0.5);
		src.connect(gain).connect(c.destination);
		src.start();
	};
	const buf = buffers.get(key);
	if (buf) go(buf);
	else void load(key).then(go);
}

/**
 * Synthesised saw pass (no sample needed): band-passed noise whose pitch drops as the blade
 * bites into the wood, with a soft attack and release. `ms` = length of the cut.
 */
export function playSaw(ms = 700, opts: { volume?: number; pitch?: number } = {}) {
	if (!enabled) return;
	const c = ensureCtx();
	if (!c) return;
	const dur = ms / 1000;
	const n = Math.ceil(c.sampleRate * dur);
	const buf = c.createBuffer(1, n, c.sampleRate);
	const d = buf.getChannelData(0);
	for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
	const src = c.createBufferSource();
	src.buffer = buf;
	const bp = c.createBiquadFilter();
	bp.type = "bandpass";
	bp.Q.value = 2.2;
	const f0 = 2600 * (opts.pitch ?? 1);
	const t = c.currentTime;
	bp.frequency.setValueAtTime(f0, t);
	bp.frequency.linearRampToValueAtTime(f0 * 0.62, t + dur * 0.3);
	bp.frequency.linearRampToValueAtTime(f0 * 0.7, t + dur);
	// the teeth: a fast tremolo
	const lfo = c.createOscillator();
	lfo.frequency.value = 38;
	const lfoGain = c.createGain();
	lfoGain.gain.value = 0.35;
	const gain = c.createGain();
	const v = 0.22 * (opts.volume ?? 1);
	gain.gain.setValueAtTime(0.0001, t);
	gain.gain.exponentialRampToValueAtTime(v, t + 0.06);
	gain.gain.setValueAtTime(v, t + Math.max(0.07, dur - 0.12));
	gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
	lfo.connect(lfoGain).connect(gain.gain);
	src.connect(bp).connect(gain).connect(c.destination);
	src.start(t);
	lfo.start(t);
	src.stop(t + dur);
	lfo.stop(t + dur);
}
