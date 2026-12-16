"""Tilladelser og hele afleveringen testes med faktisk Git og projektkopier."""
import json
from pathlib import Path
import subprocess
import tempfile
import time
import unittest
from unittest.mock import patch
import file_scope
import isolation
from server import CodexBackend


RULES = ('app/vagtplan/**', 'app/README.md')


class FileScopeTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.repo = self.root / 'repo'
        self.repo.mkdir()
        for path, content in {'app/vagtplan/main.mjs': 'old', 'app/README.md': 'readme',
                              'runner/server.py': 'trusted', 'AGENTS.md': 'rules',
                              'config/task-permissions.json': '{"version":1,"issues":{"2":["app/vagtplan/**","app/README.md"]}}',
                              '.gitignore': '*.ignored\n'}.items():
            target = self.repo / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content)
        isolation.command(['git', 'init', '-q'], self.repo)
        isolation.command(['git', 'add', '.'], self.repo)
        isolation.command(['git', '-c', 'user.name=Test', '-c', 'user.email=test@example.test', 'commit', '-qm', 'Initial'], self.repo)
        self.workspace, self.trusted = self.root / 'workspace', self.root / 'trusted'
        isolation.copy_workspace(self.repo, self.workspace)
        isolation.copy_workspace(self.repo, self.trusted)

    def tearDown(self):
        self.temp.cleanup()

    def test_exact_files_and_directory_boundaries(self):
        for path in ['app/README.md', 'app/vagtplan/main.mjs', 'app/vagtplan/nested/test.mjs']:
            self.assertTrue(file_scope.allows(path, RULES))
        for path in ['app/README.md.bak', 'app/vagtplan-other/main.mjs', 'runner/server.py', 'AGENTS.md']:
            self.assertFalse(file_scope.allows(path, RULES))

    def test_rejects_ambiguous_or_private_rules(self):
        for value in [[], ['**'], ['/**'], ['/tmp/file'], ['app/../runner'], ['app//x'], ['app/./x'],
                      ['.git/config'], ['app/.GIT/config'], ['.local/x'], ['app/.env'], ['app/*.mjs'],
                      ['config/task-permissions.json'], ['config/**'], ['app\\x'], ['app/x\n']]:
            with self.subTest(value=value), self.assertRaises(file_scope.FileScopeError):
                file_scope.validate_rules(value)

    def test_policy_is_per_issue_and_not_inferred_from_text(self):
        policy = file_scope.load_policy(self.repo / 'config/task-permissions.json')
        self.assertEqual(policy[2], RULES)
        self.assertNotIn(3, policy)
        backend = object.__new__(CodexBackend)
        backend.file_permissions = policy
        with self.assertRaisesRegex(file_scope.FileScopeError, 'ikke startet'):
            backend.run({'number': 3})

    def test_add_edit_delete_and_allowed_rename(self):
        (self.workspace / 'app/vagtplan/main.mjs').rename(self.workspace / 'app/vagtplan/renamed.mjs')
        (self.workspace / 'app/README.md').write_text('new readme')
        (self.workspace / 'app/vagtplan/new.ignored').write_text('included despite gitignore')
        patch, changed = file_scope.collect_patch(self.workspace, self.trusted, RULES)
        self.assertEqual(set(changed), {'app/vagtplan/main.mjs', 'app/vagtplan/renamed.mjs', 'app/README.md', 'app/vagtplan/new.ignored'})
        subprocess.run(['git', 'apply', '--binary', '-'], cwd=self.repo, input=patch, check=True)
        self.assertFalse((self.repo / 'app/vagtplan/main.mjs').exists())
        self.assertEqual((self.repo / 'app/vagtplan/new.ignored').read_text(), 'included despite gitignore')

    def test_entire_batch_rejected_before_copying_legal_part(self):
        (self.workspace / 'app/vagtplan/main.mjs').write_text('allowed')
        for path in ['runner/server.py', 'AGENTS.md', 'config/task-permissions.json']:
            with self.subTest(path=path):
                target = self.workspace / path
                original = target.read_text()
                target.write_text('unauthorized')
                with self.assertRaises(file_scope.FileScopeError):
                    file_scope.collect_patch(self.workspace, self.trusted, RULES)
                self.assertEqual((self.trusted / 'app/vagtplan/main.mjs').read_text(), 'old')
                target.write_text(original)

    def test_rename_checks_both_old_and_new_paths(self):
        (self.workspace / 'runner/server.py').rename(self.workspace / 'app/vagtplan/stolen.py')
        with self.assertRaises(file_scope.FileScopeError):
            file_scope.collect_patch(self.workspace, self.trusted, RULES)

    def test_symlinks_hardlinks_and_special_files_are_rejected(self):
        path = self.workspace / 'app/vagtplan/link'
        import os
        for create in [lambda: path.symlink_to('../../runner/server.py'),
                       lambda: os.link(self.workspace / 'runner/server.py', path),
                       lambda: os.mkfifo(path)]:
            create()
            with self.assertRaises(file_scope.FileScopeError):
                file_scope.collect_patch(self.workspace, self.trusted, RULES)
            path.unlink()

    def test_readonly_project_and_narrow_writable_mounts(self):
        args = isolation.base_args('test', self.workspace, isolation.NETWORK, read_only_workspace=True)
        self.assertIn(f'type=bind,source={self.workspace},target=/workspace,readonly', args)
        mounts = file_scope.writable_mounts(self.workspace, RULES)
        self.assertEqual([target for _, target in mounts], ['/workspace/app/vagtplan', '/workspace/app/README.md'])
        (self.workspace / 'app/escape').symlink_to(self.root)
        with self.assertRaises(file_scope.FileScopeError):
            file_scope.writable_mounts(self.workspace, ['app/escape/**'])

    def simulate_agent(self, root, worktree, folder, job, deadline, prompt, execute):
        # Den simulerede agent starter ingen container, heller ikke ved oprydning.
        with patch('isolation.cleanup_container'):
            return isolation.run_agent(root, worktree, folder, job, deadline, prompt, execute, RULES)

    def test_delivery_ignores_forged_patch_and_agent_git_configuration(self):
        control_root = Path(__file__).resolve().parents[1]
        folder = self.root / 'job'
        folder.mkdir()
        def execute(args, cwd, logs, timeout, prompt):
            workspace = folder / 'workspace'
            (workspace / 'app/vagtplan/main.mjs').write_text('legitimate')
            (workspace / 'app/vagtplan/new.ignored').write_text('must be delivered despite gitignore')
            (workspace / '.git/config').write_text('[core]\n fsmonitor = must-not-run\n')
            output = folder / 'container-output'
            (output / 'result.json').write_text(json.dumps({'status': 'question', 'summary': 'Question', 'tests': [], 'questions': ['Which colour?'], 'files_changed': ['runner/server.py']}))
            (output / 'change.patch').write_text('forged untrusted patch')
            self.assertIn('/control/agent.sh', args)
            return 0
        result, trusted = self.simulate_agent(control_root, self.repo, folder, {'job_id': 'a'*36}, time.monotonic()+10, '', execute)
        self.assertEqual(result['files_changed'], ['app/vagtplan/main.mjs', 'app/vagtplan/new.ignored'])
        self.assertEqual((self.repo / 'app/vagtplan/main.mjs').read_text(), 'legitimate')
        self.assertEqual((self.repo / 'runner/server.py').read_text(), 'trusted')
        self.assertIn('app/vagtplan/new.ignored', isolation.command(['git', 'diff', '--cached', '--name-only'], self.repo))
        self.assertNotEqual(trusted, folder / 'workspace')

    def test_forbidden_delivery_leaves_host_worktree_unchanged(self):
        folder = self.root / 'job'
        folder.mkdir()
        def execute(args, cwd, logs, timeout, prompt):
            (folder / 'workspace/app/vagtplan/main.mjs').write_text('legal part')
            (folder / 'workspace/runner/server.py').write_text('illegal part')
            (folder / 'container-output/result.json').write_text('{"status":"done"}')
            return 0
        with self.assertRaises(file_scope.FileScopeError):
            self.simulate_agent(Path(__file__).resolve().parents[1], self.repo, folder, {'job_id': 'b'*36}, time.monotonic()+10, '', execute)
        self.assertEqual((self.repo / 'app/vagtplan/main.mjs').read_text(), 'old')
        self.assertEqual(isolation.command(['git', 'status', '--porcelain'], self.repo), '')


if __name__ == '__main__':
    unittest.main()
