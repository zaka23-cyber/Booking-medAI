#!/usr/bin/env python3
"""Kontroller reelle og forhåndsviste forbindelser efter forenklingen."""
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def check(workflow):
    names = {n['name'] for n in workflow['nodes']}
    for source, ports in workflow['connections'].items():
        assert source in names, source
        for outputs in ports.values():
            for edges in outputs:
                for edge in edges:
                    assert edge['node'] in names, edge['node']
    for node in workflow['nodes']:
        for reference in re.findall(r"\$\(['\"]([^'\"]+)['\"]\)", json.dumps(node['parameters'], ensure_ascii=False)):
            assert reference in names, reference
    assert workflow['active'] is False
    return names


with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    for name in ['scripts','workflow-code','prompts','config']:
        shutil.copytree(ROOT/name, root/name)
    (root/'workflows').mkdir()
    for args in [[], ['--write-to-github'], ['--write-to-github','--enable-schedule']]:
        subprocess.run(['python3',str(root/'scripts/build_refinement.py'),*args],check=True,capture_output=True)
        flow = json.loads((root/'workflows/01-ai-praecisering.json').read_text())
        names = check(flow)
        if args:
            assert not {'Skriv før AI?','Skriv til GitHub?','Reparer kun i skrivemodus?','Forhåndsvisning','Eksisterende forslag'} & names
            assert flow['connections']['Skal AI køre?']['main'][0][0]['node'] == 'Kontroller før start'
            assert flow['connections']['Skal AI køre?']['main'][1][0]['node'] == 'Læs opgaven igen'
            assert {'Kontroller overtagelse','Kontroller opgaven','Bevar brugerens valg'} <= names
        else:
            assert {'Skriv før AI?','Skriv til GitHub?','Forhåndsvisning'} <= names
    for script, files in [('build_http_workflows.py',['02-http-start.json','04-runner-results.json']),('build_pr_status.py',['03-pr-status.json'])]:
        subprocess.run(['python3',str(root/'scripts'/script)],check=True,capture_output=True)
        for filename in files:
            flow=json.loads((root/'workflows'/filename).read_text());check(flow)
            assert any(n['type'].endswith('.stickyNote') for n in flow['nodes'])
print('OK: tre præciseringsvarianter og de øvrige tre workflows har gyldige forbindelser og bevarede kontrolpunkter.')
