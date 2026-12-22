import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const repository = join(root, '../..');
const evalRoot = process.env.EYEFUL_EVAL ?? join(repository, '../eyeful-eval');
const saved = join(
	evalRoot,
	'.eval/swebench/runs/61c1b8b/pytest-dev__pytest-10051/panel-1/execution'
);

const lines = readFileSync(join(saved, 'eyeful.log'), 'utf8').split('\n');
const field = (line: string, name: string) => {
	const match = new RegExp(`${name}=("[^"]*"|\\S+)`).exec(line);
	if (!match?.[1]) throw new Error(`No ${name} in: ${line}`);
	return match[1].replaceAll('"', '');
};
const stamp = (line: string) => Date.parse(field(line, 'time'));
const timed = lines.filter((line) => line.startsWith('time='));
const [first] = timed;
if (!first) throw new Error('The saved log has no timed lines.');
const origin = stamp(first);
const at = (line: string) => Number(((stamp(line) - origin) / 1000).toFixed(2));

const agents = timed
	.filter((line) => line.includes('msg="agent run"'))
	.map((line) => {
		const end = at(line);
		const start = Math.max(0, end - Number(field(line, 'seconds')));
		return { role: field(line, 'role'), start: Number(start.toFixed(2)), end };
	});
const commands = timed
	.filter((line) => line.includes('msg=command'))
	.map((line) => ({ t: at(line), ok: line.endsWith('error=<nil>') }));
const [suite] = timed
	.filter((line) => line.includes('msg=command'))
	.map((line) => ({
		tests: field(line, 'run')
			.split(' ')
			.filter((word) => word.includes('::'))
			.map((test) => test.slice(test.indexOf('::') + 2)),
		ok: line.endsWith('error=<nil>')
	}))
	.filter((run) => run.tests.length > 1);
if (!suite) throw new Error('The saved log has no run of the existing tests.');
const reproductions = timed
	.filter((line) => line.includes('msg=reproduction'))
	.map((line) => ({ t: at(line), test: field(line, 'test'), runs: field(line, 'runs') }));
const [jev] = timed.filter((line) => line.includes('msg="jev run"')).map(at);
const [done] = timed.filter((line) => line.includes('msg=done')).map(at);
if (!jev || !done) throw new Error('The saved log has no Jev run or no end.');

const comment: { summary: string[]; notes: { Path: string; Line: number; Body: string }[] } =
	JSON.parse(
		execFileSync('go', ['run', './apps/video/scripts/comment'], {
			cwd: repository,
			encoding: 'utf8',
			input: readFileSync(join(saved, 'result.json'))
		})
	);

const film = {
	done,
	agents,
	commands,
	suite,
	reproductions,
	jev,
	...comment,
	diff: readFileSync(join(saved, 'change.diff'), 'utf8')
};
writeFileSync(join(root, 'footage/run.js'), `window.RUN = ${JSON.stringify(film, null, 2)};\n`);
console.log(
	`Wrote footage/run.js: ${agents.length} agent runs, ${commands.length} commands, ${reproductions.length} reproductions, done at ${done} s`
);
