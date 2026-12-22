import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from '@playwright/test';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const raw = join(root, 'footage/raw');
const demo = '/Users/Shared/eyeful-demo';
const run = '.eyeful/runs/20261123-022802';
const terminal = 'http://127.0.0.1:7681/';
const theme = {
	background: '#0d1117',
	foreground: '#e6edf3',
	cursor: '#e6edf3',
	selectionBackground: '#264f78',
	black: '#484f58',
	red: '#ff7b72',
	green: '#3fb950',
	yellow: '#d29922',
	blue: '#58a6ff',
	magenta: '#bc8cff',
	cyan: '#39c5cf',
	white: '#b1bac4',
	brightBlack: '#6e7681',
	brightRed: '#ffa198',
	brightGreen: '#56d364',
	brightYellow: '#e3b341',
	brightBlue: '#79c0ff',
	brightMagenta: '#d2a8ff',
	brightCyan: '#56d4dd',
	brightWhite: '#ffffff'
};

type Spot = { t: number; top: number };
let spots: Record<string, Spot> = {};
let takeStart = 0;

function rows(page: Page) {
	return page.$$eval('.xterm-rows > div', (elements) =>
		elements.map((element) => ({
			text: element.textContent.replaceAll(' ', ' '),
			top: element.getBoundingClientRect().top
		}))
	);
}

async function until(page: Page, match: RegExp) {
	const started = Date.now();
	for (;;) {
		const line = (await rows(page)).find((row) => match.test(row.text));
		if (line) return line;
		if (Date.now() - started > 20000) throw new Error(`Timed out waiting for ${match}.`);
		await page.waitForTimeout(50);
	}
}

async function spot(page: Page, name: string, match: RegExp) {
	const line = await until(page, match);
	spots[name] = {
		t: Number(((Date.now() - takeStart) / 1000).toFixed(2)),
		top: Math.round(line.top)
	};
}

async function type(page: Page, text: string) {
	const pace = text.length > 60 ? 0.35 : 1;
	for (const char of text) {
		await page.keyboard.type(char);
		await page.waitForTimeout(pace * (char === ' ' ? 55 : 30 + ((char.charCodeAt(0) * 7) % 24)));
	}
}

async function command(page: Page, text: string) {
	await type(page, text);
	await page.waitForTimeout(350);
	await page.keyboard.press('Enter');
}

const prompt = /\) \$\s*$/;

const takes: [string, (page: Page) => Promise<void>][] = [
	[
		'change',
		async (page) => {
			await page.waitForTimeout(500);
			await command(page, 'git log --oneline -2');
			await until(page, prompt);
			await page.waitForTimeout(700);
			await command(page, 'git diff main');
			await until(page, /self\.handler\.reset\(\)/);
			await spot(page, 'removed', /def clear\(self\) -> None:/);
			await spot(page, 'added', /\+\s+self\.handler\.reset\(\)/);
			await page.waitForTimeout(4200);
		}
	],
	[
		'review',
		async (page) => {
			await command(page, 'clear');
			await page.waitForTimeout(500);
			await command(page, `eyeful review --base main --run ${run} | glow`);
			await until(page, /Run these commands\? \[y\/N\]/);
			await spot(page, 'commands', /^\s+setup\s/);
			await spot(page, 'confirm', /Run these commands/);
			await page.waitForTimeout(2400);
			await type(page, 'y');
			await page.waitForTimeout(500);
			await page.keyboard.press('Enter');
			await spot(page, 'report', /^\s+eyeful review\s*$/);
			await spot(page, 'table', /Severity\s+│/);
			await page.waitForTimeout(5200);
			await type(page, '/eyeful ran');
			await page.waitForTimeout(400);
			await page.keyboard.press('Enter');
			await spot(page, 'ran', /^\s+eyeful ran the reproduction/);
			await page.waitForTimeout(5600);
			await page.keyboard.press('d');
			await until(page, /logging\.py:443\s+caplog\.clear\(\)/);
			await spot(page, 'fix', /Verified fix in/);
			await page.waitForTimeout(4400);
			await type(page, 'q');
			await spot(page, 'saved', /^Saved review\.md/);
			await page.waitForTimeout(2600);
		}
	],
	[
		'workflow',
		async (page) => {
			await command(page, 'git switch -q main && clear');
			await page.waitForTimeout(500);
			await command(
				page,
				'curl -fsSL https://raw.githubusercontent.com/Pleasurecruise/eyeful/main/.github/workflows/eyeful.yml --create-dirs -o .github/workflows/eyeful.yml'
			);
			await until(page, prompt);
			await page.waitForTimeout(500);
			await command(page, 'cat .github/workflows/eyeful.yml');
			await until(page, /secrets: inherit/);
			await spot(page, 'on', /^on:/);
			await spot(page, 'uses', /uses: Pleasurecruise/);
			await page.waitForTimeout(3200);
			await command(
				page,
				'git add .github && git commit -qm "ci: review pull requests with eyeful" && git log --oneline -1'
			);
			await spot(page, 'commit', /\(HEAD -> main\) ci: review/);
			await page.waitForTimeout(2000);
		}
	],
	[
		'agent',
		async (page) => {
			await command(page, 'git switch -q agent-work && clear');
			await until(page, prompt);
			await page.waitForTimeout(300);
			takeStart = Date.now();
			await page.waitForTimeout(400);
			await command(page, 'git log --oneline -1');
			await spot(page, 'commit', /Rework src\/_pytest\/logging\.py/);
			await page.waitForTimeout(1600);
			await command(page, `eyeful review --base main --yes --run ${run} > /dev/null`);
			await spot(page, 'saved', /^Saved review\.md/);
			await page.waitForTimeout(2200);
			await command(
				page,
				`jq '.findings[] | select(.reproduced) | {line, summary, test: .test.path, fix: .fix[0].path}' ${run}/findings.json`
			);
			await until(page, /test_caplog_clear_updates_get_records/);
			await spot(page, 'json', /^\{/);
			await page.waitForTimeout(5200);
		}
	]
];

execFileSync('bash', [join(root, 'scripts/stage.sh')], { stdio: 'inherit' });
writeFileSync(`${demo}/pi.log`, '');
const ttyd = spawn(
	'ttyd',
	[
		'-p',
		'7681',
		'-W',
		'-i',
		'127.0.0.1',
		'-t',
		'disableLeaveAlert=true',
		'-t',
		'rendererType=dom',
		'-t',
		'fontSize=19',
		'-t',
		'lineHeight=1.25',
		'-t',
		'fontFamily=Menlo, monospace',
		'-t',
		`theme=${JSON.stringify(theme)}`,
		'bash',
		'--noprofile',
		'--rcfile',
		`${demo}/rc`
	],
	{ stdio: 'ignore' }
);
for (
	let attempt = 0;
	!(await fetch(terminal).then(
		(response) => response.ok,
		() => false
	));
	attempt += 1
) {
	if (attempt === 50) throw new Error('ttyd never started.');
	await new Promise((resolve) => setTimeout(resolve, 100));
}

rmSync(raw, { recursive: true, force: true });
mkdirSync(raw, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	deviceScaleFactor: 2
});
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setDeviceMetricsOverride', {
	width: 1440,
	height: 900,
	deviceScaleFactor: 2,
	mobile: false,
	screenWidth: 1440,
	screenHeight: 900
});
await page.goto(terminal);
await page.addStyleTag({
	content: `html, body { background: ${theme.background} !important; margin: 0; } body { box-sizing: border-box; height: 100vh; padding: 24px 28px; overflow: hidden; } #terminal-container { width: 100% !important; height: 100% !important; padding: 0 !important; }`
});
await page.evaluate(() => window.dispatchEvent(new Event('resize')));
await until(page, prompt);
const [first, second] = await rows(page);
if (!first || !second) throw new Error('The terminal has no rows.');
const cell = second.top - first.top;

const frames: { at: number; file: string }[] = [];
const acks: Promise<object>[] = [];
cdp.on('Page.screencastFrame', (frame) => {
	if (frame.metadata.deviceHeight !== 900)
		throw new Error(`A frame is ${frame.metadata.deviceHeight} px tall.`);
	const file = join(raw, `${String(frames.length).padStart(6, '0')}.jpg`);
	writeFileSync(file, Buffer.from(frame.data, 'base64'));
	frames.push({ at: Date.now() / 1000, file });
	acks.push(cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }));
});
await cdp.send('Page.startScreencast', {
	format: 'jpeg',
	quality: 92,
	maxWidth: 2880,
	maxHeight: 1800
});
await page.waitForTimeout(500);

const log: Record<string, Record<string, Spot>> = {};
const marks: [string, number, number][] = [];
for (const [name, play] of takes) {
	spots = {};
	takeStart = Date.now();
	await play(page);
	log[name] = spots;
	marks.push([name, takeStart / 1000, Date.now() / 1000]);
	console.log(`${name}: ${((Date.now() - takeStart) / 1000).toFixed(2)} s`);
}

await cdp.send('Page.stopScreencast');
await Promise.all(acks);
await browser.close();
ttyd.kill();

const calls = readFileSync(`${demo}/pi.log`, 'utf8').trim().split('\n').filter(Boolean);
if (calls.some((line) => line !== 'pi --version'))
	throw new Error(`A model was called during the recording: ${calls.join('; ')}`);

for (const [name, start, end] of marks) {
	const dir = join(raw, name);
	mkdirSync(dir);
	for (let frame = 0; start + frame / 30 < end; frame += 1) {
		const at = start + frame / 30;
		const shown = frames.findLast((candidate) => candidate.at <= at);
		if (!shown) throw new Error(`No frame before ${name} started.`);
		symlinkSync(shown.file, join(dir, `${String(frame).padStart(6, '0')}.jpg`));
	}
	execFileSync('ffmpeg', [
		'-loglevel',
		'error',
		'-y',
		'-framerate',
		'30',
		'-i',
		join(dir, '%06d.jpg'),
		'-vf',
		'scale=2880:1800:flags=lanczos',
		'-c:v',
		'libx264',
		'-crf',
		'16',
		'-g',
		'15',
		'-pix_fmt',
		'yuv420p',
		'-an',
		join(root, `footage/${name}.mp4`)
	]);
	console.log(`Wrote footage/${name}.mp4`);
}
const lengths = Object.fromEntries(
	marks.map(([name, start, end]) => [name, Number((end - start).toFixed(2))])
);
writeFileSync(
	join(root, 'footage/takes.js'),
	`window.TAKES = ${JSON.stringify({ cell, spots: log, lengths }, null, 2)};\n`
);
rmSync(raw, { recursive: true });
