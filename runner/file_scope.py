"""Betroet tilladelse pr. issue og kontrol af filer uden agentens Git-metadata."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess


class FileScopeError(ValueError):
    pass


def normal_path(value):
    if not isinstance(value, str) or not value or re.search(r'[\x00-\x1f\x7f\\]', value):
        raise FileScopeError('Ugyldig filsti i filgodkendelsen.')
    parts = value.split('/')
    if any(p in {'', '.', '..'} for p in parts) or any(p.lower() in {'.git', '.local'} or p.lower().startswith('.env') for p in parts):
        raise FileScopeError('Privat eller ugyldig filsti i filgodkendelsen.')
    return value


def validate_rules(rules):
    if not isinstance(rules, list) or not 1 <= len(rules) <= 50:
        raise FileScopeError('Opgaven mangler en afgrænset liste over godkendte filer.')
    checked = []
    for rule in rules:
        directory = isinstance(rule, str) and rule.endswith('/**')
        path = normal_path(rule[:-3] if directory else rule)
        if path.lower() == 'config/task-permissions.json':
            raise FileScopeError('Agenten må ikke ændre sin egen tilladelsesfil.')
        if any(c in path for c in '*?[]'):
            raise FileScopeError('Brug kun en konkret fil eller en mappe med /**.')
        if directory and 'config/task-permissions.json'.startswith(path + '/'):
            raise FileScopeError('Tilladelsesfilen må ikke være med i agentens skriveområde.')
        checked.append(path + '/**' if directory else path)
    return tuple(dict.fromkeys(checked))


def load_policy(path):
    value = json.loads(Path(path).read_text())
    if not isinstance(value, dict) or set(value) != {'version', 'issues'} or type(value['version']) is not int or value['version'] != 1 or not isinstance(value['issues'], dict):
        raise FileScopeError('Ugyldigt format i den betroede tilladelsesfil.')
    policy = {}
    for number, rules in value['issues'].items():
        if not re.fullmatch(r'[1-9][0-9]*', number):
            raise FileScopeError('Tilladelser skal knyttes til et konkret issue.')
        policy[int(number)] = validate_rules(rules)
    return policy


def allows(path, rules):
    normal_path(path)
    if path.lower() == 'config/task-permissions.json':
        return False
    return any(path.startswith(rule[:-2]) if rule.endswith('/**') else path == rule for rule in rules)


def check_paths(paths, rules):
    if any(not allows(path, rules) for path in paths):
        raise FileScopeError('Ændringer uden for godkendte filer blev afvist; ingen ændringer afleveret.')


def writable_mounts(workspace, rules):
    """Rodmount er read-only; kun disse underområder får skrivbare mounts."""
    workspace = Path(workspace)
    mounts = []
    for rule in validate_rules(list(rules)):
        directory = rule.endswith('/**')
        relative = rule[:-3] if directory else rule
        target = workspace / relative
        # Snapshot og tilladelser er betroede, men afvis alligevel links i forældre.
        for parent in [target, *target.parents]:
            if parent == workspace:
                break
            if parent.is_symlink():
                raise FileScopeError('Links må ikke bruges som skriveområde.')
        target.parent.mkdir(parents=True, exist_ok=True)
        if directory:
            target.mkdir(exist_ok=True)
        elif not target.exists():
            target.touch()
        if directory != target.is_dir() or (not directory and not target.is_file()):
            raise FileScopeError('Filgodkendelsen matcher ikke typen i projektet.')
        mounts.append((str(target), '/workspace/' + relative))
    return mounts


def files(root):
    result = {}
    for folder, directories, names in os.walk(root, followlinks=False):
        if Path(folder) == Path(root):
            directories[:] = [d for d in directories if d != '.git']
        for name in [*directories, *names]:
            path = Path(folder) / name
            info = path.lstat()
            relative = path.relative_to(root).as_posix()
            normal_path(relative)
            if stat.S_ISDIR(info.st_mode):
                continue
            if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
                raise FileScopeError('Links og særlige filtyper afvises; ingen ændringer afleveret.')
            digest = hashlib.sha256()
            with path.open('rb') as stream:
                for block in iter(lambda: stream.read(1024 * 1024), b''):
                    digest.update(block)
            result[relative] = (digest.digest(), bool(info.st_mode & 0o111))
    return result


def collect_patch(workspace, trusted, rules):
    """Kontrollér HELE ændringen før kopiering; .git fra agenten læses aldrig."""
    before, after = files(trusted), files(workspace)
    changed = sorted(p for p in before.keys() | after.keys() if before.get(p) != after.get(p))
    check_paths(changed, rules)
    for relative in changed:
        source, target = Path(workspace) / relative, Path(trusted) / relative
        if relative not in after:
            target.unlink()
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
    subprocess.run(['git', 'add', '--all', '--force'], cwd=trusted, check=True, capture_output=True)
    patch = subprocess.check_output(['git', 'diff', '--cached', '--binary', '--full-index', '--no-ext-diff', '--no-renames', 'HEAD'], cwd=trusted)
    if len(patch) > 5_000_000:
        raise FileScopeError('Ændringen er for stor; ingen ændringer afleveret.')
    return patch, changed
