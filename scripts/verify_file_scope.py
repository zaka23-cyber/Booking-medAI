#!/usr/bin/env python3
"""Kontrolleret Docker-prøve uden modelkald, GitHub eller rigtige agentopgaver."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import uuid

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'runner'))
import file_scope
import isolation
from server import execute_process


with tempfile.TemporaryDirectory(prefix='factory-scope-') as name:
    root = Path(name)
    source = root / 'source'
    source.mkdir()
    for path in ['app/vagtplan/main.mjs', 'app/README.md', 'AGENTS.md', 'runner/server.py', 'config/task-permissions.json']:
        target = source / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text('original\n')
    isolation.command(['git', 'init', '-q'], source)
    isolation.command(['git', 'add', '.'], source)
    isolation.command(['git', '-c', 'user.name=Probe', '-c', 'user.email=probe@example.invalid', 'commit', '-qm', 'Probe'], source)
    control_root = root / 'control-root'
    (control_root / 'config').mkdir(parents=True)
    (control_root / 'runner/container').mkdir(parents=True)
    (control_root / 'config/agent-result.schema.json').write_text('{}')
    script = control_root / 'runner/container/agent.sh'
    script.write_text('''#!/bin/sh
set -eu
for path in AGENTS.md runner/server.py config/task-permissions.json .git/config; do
  if (printf forbidden > "/workspace/$path") 2>/dev/null; then
    echo "unexpected write permission" >&2; exit 90
  fi
done
printf allowed > /workspace/app/vagtplan/main.mjs
printf new > /workspace/app/vagtplan/new.mjs
printf readme > /workspace/app/README.md
printf '{"status":"done","summary":"Controlled Docker probe","tests":[],"questions":[],"files_changed":[]}' > /output/result.json
''')
    folder = root / 'valid-job'
    folder.mkdir()
    job = {'job_id': str(uuid.uuid4())}
    result, trusted = isolation.run_agent(control_root, source, folder, job, time.monotonic()+120, '', execute_process,
                                         ('app/vagtplan/**', 'app/README.md'))
    assert (source / 'app/vagtplan/main.mjs').read_text() == 'allowed'
    assert (source / 'runner/server.py').read_text() == 'original\n'
    assert (source / 'config/task-permissions.json').read_text() == 'original\n'
    print('PASS: Docker blocked writes to rules, runner, permissions and .git; allowed app and README writes were delivered.')
    # En symlink kan oprettes i den skrivbare mappe, men må aldrig afleveres.
    script.write_text('''#!/bin/sh
set -eu
printf should-not-deliver > /workspace/app/vagtplan/main.mjs
ln -s ../../runner/server.py /workspace/app/vagtplan/escape
printf '{"status":"done","summary":"Controlled link probe","tests":[],"questions":[],"files_changed":[]}' > /output/result.json
''')
    folder = root / 'invalid-job'
    folder.mkdir()
    try:
        isolation.run_agent(control_root, source, folder, {'job_id': str(uuid.uuid4())}, time.monotonic()+120, '', execute_process,
                            ('app/vagtplan/**', 'app/README.md'))
        raise AssertionError('Link was accepted')
    except file_scope.FileScopeError:
        assert (source / 'app/vagtplan/main.mjs').read_text() == 'allowed'
        assert not (source / 'app/vagtplan/escape').exists()
    print('PASS: Symlink delivery rejected atomically; the legal part was not copied either.')

    # De rigtige runner-tests køres også i den nye read-only testcontainer.
    verification = root / 'checks'
    verification.mkdir()
    workspace = root / 'test-workspace'
    isolation.copy_workspace(ROOT, workspace)
    checks = [{'name': 'Runner in read-only Docker', 'cwd': '.',
               'argv': ['python3', '-m', 'unittest', 'discover', '-s', 'runner', '-p', 'test_*.py'], 'require_tests': True}]
    outcomes = isolation.verify(ROOT, workspace, verification, {'job_id': str(uuid.uuid4())}, time.monotonic()+120, execute_process, checks)
    print(json.dumps(outcomes))
    if any(c['exit_code'] != 0 for c in outcomes):
        print((verification / 'checks/0/stderr.txt').read_text()[-6000:])
    assert all(c['exit_code'] == 0 for c in outcomes), 'Read-only verifier tests failed'
