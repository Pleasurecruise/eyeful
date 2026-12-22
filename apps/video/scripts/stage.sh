#!/usr/bin/env bash
set -euo pipefail
video=$(cd "$(dirname "$0")/.." && pwd)
eval_root=${EYEFUL_EVAL:-$(cd "$video/../../../eyeful-eval" && pwd)}
saved=$eval_root/.eval/swebench/runs/61c1b8b/pytest-dev__pytest-10051/panel-1/execution
set -- $(python3 -c 'import json, sys; s = json.load(open(sys.argv[1])); print(s["root"], s["base"], s["head"])' "$saved/snapshot.json")
demo=/Users/Shared/eyeful-demo
run=$demo/pytest/.eyeful/runs/20261123-022802

rm -rf "$demo"
mkdir -p "$demo/bin" "$demo/Library/Application Support/eyeful"
git -c advice.detachedHead=false clone -q "$1" "$demo/pytest"
git -C "$demo/pytest" -c advice.detachedHead=false checkout -q -B caplog-reset "$3"
git -C "$demo/pytest" branch -q -f main "$2"
git -C "$demo/pytest" branch -q agent-work "$3"
git -C "$demo/pytest" remote remove origin
printf '.eyeful/\n' >> "$demo/pytest/.git/info/exclude"
mkdir -p "$run"
cp -R "$saved/stages" "$saved/agents" "$saved/change.diff" "$saved/snapshot.json" "$run/"

ln -s "$eval_root/.eval/bin/eyeful-61c1b8b" "$demo/bin/eyeful"
cat > "$demo/bin/pi" <<'PI'
#!/bin/sh
echo "pi $*" >> /Users/Shared/eyeful-demo/pi.log
case "$1" in --version) echo 1.6.0; exit 0 ;; esac
echo "the demo never calls a model" >&2
exit 1
PI
chmod +x "$demo/bin/pi"
printf '{"agent":"pi","typesafe_api_key":"demo-never-sent"}\n' > "$demo/Library/Application Support/eyeful/settings.json"
printf '[user]\n\tname = Demo\n\temail = demo@example.com\n[color]\n\tui = always\n' > "$demo/.gitconfig"
mkdir -p "$demo/Library/Preferences/glow"
printf 'style: dark\npager: true\nwidth: 112\n' > "$demo/Library/Preferences/glow/glow.yml"
cat > "$demo/rc" <<'RC'
export PATH=/Users/Shared/eyeful-demo/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin
export HOME=/Users/Shared/eyeful-demo
export TERM=xterm-256color LANG=en_GB.UTF-8 LESS=-R GIT_PAGER=cat BASH_SILENCE_DEPRECATION_WARNING=1
PS1='\[\e[34m\]\W\[\e[0m\] (\[\e[32m\]$(git branch --show-current 2>/dev/null)\[\e[0m\]) $ '
cd /Users/Shared/eyeful-demo/pytest
clear
RC
echo "Staged the demo in $demo"
