import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const context: { window: { CUTS?: Record<string, number | number[]> } } = { window: {} };
runInNewContext(readFileSync(join(root, 'cuts.js'), 'utf8'), context);
const cut = (name: string) => {
	const value = context.window.CUTS?.[name];
	if (typeof value !== 'number') throw new Error(`cuts.js has no number ${name}.`);
	return value;
};
const pick = <T>(list: readonly T[], index: number) => {
	const value = list[index % list.length];
	if (value === undefined) throw new Error('Empty list.');
	return value;
};

const rate = 48000;
const length = cut('length');
const beat = 60 / 116;
const samples = new Float32Array(rate * length * 2);
let seed = 7;
const noise = () => {
	seed = (seed * 1664525 + 1013904223) >>> 0;
	return (seed / 2 ** 32) * 2 - 1;
};
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const add = (at: number, sample: number, pan = 0) => {
	const index = Math.floor(at * rate) * 2;
	const left = samples[index];
	const right = samples[index + 1];
	if (left === undefined || right === undefined) return;
	samples[index] = left + sample * (1 - Math.max(0, pan));
	samples[index + 1] = right + sample * (1 + Math.min(0, pan));
};
const cards = ['local', 'maintainer', 'agent'].map((name) => ({
	from: cut(name) - beat,
	to: cut(name) + 3
}));
const drums = (t: number) =>
	t >= cut('local') && t < cut('results') && !cards.some(({ from, to }) => t >= from && t < to);
const fade = (t: number) => Math.min(1, t / 1.5, Math.max(0, (length - t) / 2.5));

const chords = [
	[57, 60, 64],
	[53, 57, 60],
	[48, 52, 55],
	[55, 59, 62]
];
const melody = [0, -1, 2, 1, -1, 0, 2, -1, 1, -1, 0, 2, -1, 1, 2, -1];
const groove = [0, 1.5, 2.5, 3, 3.5];

for (let step = 0; step * beat < length; step += 1) {
	const at = step * beat;
	const chord = pick(chords, Math.floor(step / 4));
	if (drums(at)) {
		for (let i = 0; i < rate * 0.3; i += 1) {
			const t = i / rate;
			const decay = Math.exp(-t * 16);
			add(
				at + t,
				Math.sin(2 * Math.PI * (45 * t + (75 / 30) * (1 - Math.exp(-t * 30)))) *
					decay *
					0.5 *
					fade(at)
			);
		}
		for (let i = 0; i < rate * 0.04 && step % 2 === 1; i += 1)
			for (const offset of [0, 0.011, 0.022])
				add(at + offset + i / rate, noise() * Math.exp((-i / rate) * 70) * 0.09 * fade(at), 0.1);
	}
	if (at >= cut('problem') && at < cut('end'))
		for (const half of [0.5, 0.75])
			for (let i = 0, low = 0; i < rate * 0.03; i += 1) {
				const raw = noise();
				low += (raw - low) * 0.5;
				add(
					at + half * beat + i / rate,
					(raw - low) * Math.exp((-i / rate) * 120) * (half === 0.5 ? 0.06 : 0.025) * fade(at),
					0.35
				);
			}
	if (at >= cut('problem') && step % 4 === 0)
		for (const offset of groove) {
			const start = at + offset * beat;
			const f = hz(pick(chord, 0) - 24);
			for (let i = 0, low = 0; i < rate * beat * 0.45; i += 1) {
				const t = i / rate;
				const wave =
					Math.sin(2 * Math.PI * f * t) +
					0.5 * Math.sin(4 * Math.PI * f * t) +
					0.25 * Math.sin(6 * Math.PI * f * t);
				low += (wave - low) * 0.08;
				add(start + t, low * Math.exp(-t * 7) * 0.16 * fade(start));
			}
		}
	for (const quarter of [0, 1, 2, 3]) {
		const index = pick(melody, step * 4 + quarter);
		const start = at + (quarter * beat) / 4;
		if (index < 0 || start >= length) continue;
		const f = hz(pick(chord, index) + 12 + (step % 8 >= 4 && quarter === 2 ? 12 : 0));
		const gain = at < cut('problem') || at >= cut('results') ? 0.05 : 0.07;
		for (let i = 0; i < rate * 0.5; i += 1) {
			const t = i / rate;
			const tone =
				Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(8 * Math.PI * f * t) * Math.exp(-t * 40);
			add(start + t, tone * Math.exp(-t * 7) * gain * fade(start), quarter % 2 ? 0.3 : -0.3);
		}
	}
}

for (const name of ['local', 'maintainer', 'agent']) {
	for (let i = 0, low = 0; i < rate * beat * 2; i += 1) {
		const x = i / (rate * beat * 2);
		low += (noise() - low) * (0.01 + 0.25 * x);
		add(cut(name) - beat * 2 + i / rate, low * x ** 2 * 0.25);
	}
}
for (const [index, note] of [57, 64, 69].entries())
	for (let i = 0; i < rate * 3; i += 1) {
		const t = i / rate;
		add(
			cut('end') + 0.2 + index * 0.08 + t,
			Math.sin(2 * Math.PI * hz(note) * t) * Math.exp(-t * 1.4) * 0.06
		);
	}

execFileSync(
	'ffmpeg',
	[
		'-loglevel',
		'error',
		'-y',
		'-f',
		'f32le',
		'-ar',
		String(rate),
		'-ac',
		'2',
		'-i',
		'pipe:0',
		'-af',
		'loudnorm=I=-18:TP=-1.5:LRA=11',
		'-c:a',
		'aac',
		'-b:a',
		'192k',
		join(root, 'assets/audio/soundtrack.m4a')
	],
	{ input: Buffer.from(samples.buffer), maxBuffer: 1 << 30 }
);
console.log(`Wrote assets/audio/soundtrack.m4a, ${length} s`);
