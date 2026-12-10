import os
from pathlib import Path
import subprocess
import tempfile
import unittest


class BackupTest(unittest.TestCase):
    def run_backup(self, failure=""):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            media = root / "media"
            media.mkdir()
            state = root / "state"
            compose = root / "compose.yaml"
            compose.touch()
            password = root / "password"
            password.touch()
            log = root / "calls"
            bin_dir = root / "bin"
            bin_dir.mkdir()
            (bin_dir / "flock").write_text("#!/bin/sh\nexit 0\n")
            (bin_dir / "docker").write_text(
                '#!/bin/sh\necho "docker $*" >> "$LOG"\n'
                'case "$*" in\n'
                '  *"pg_dump"*) [ "$FAIL" != dump ] || exit 1; echo dump;;\n'
                '  *"pg_restore"*) [ "$FAIL" != restore ] || exit 1; cat >/dev/null;;\n'
                '  *"ps -q cms"*) echo cms-id;;\n'
                '  *) echo test;;\n'
                'esac\n'
            )
            (bin_dir / "restic").write_text(
                '#!/bin/sh\necho "restic $*" >> "$LOG"\n'
                '[ "$1" != "$FAIL" ]\n'
            )
            for command in bin_dir.iterdir():
                command.chmod(0o755)
            source = Path(__file__).with_name("backup.sh").read_text()
            source = source.replace("/mnt/tecnofreak/media_data", str(media))
            source = source.replace("/var/lib/tecnofreak-backup", str(state))
            script = root / "backup.sh"
            script.write_text(source)
            env = os.environ | {
                "PATH": f"{bin_dir}:{os.environ['PATH']}",
                "COMPOSE_FILE": str(compose),
                "RESTIC_REPOSITORY": str(root / "repo"),
                "RESTIC_PASSWORD_FILE": str(password),
                "LOG": str(log),
                "FAIL": failure,
            }
            result = subprocess.run(["bash", str(script)], env=env, capture_output=True, text=True)
            calls = log.read_text().splitlines()
            self.assertFalse((state / "staging" / "database.dump").exists())
            return result, calls

    def test_success_backs_up_before_check_and_retention(self):
        result, calls = self.run_backup()
        self.assertEqual(result.returncode, 0, result.stderr)
        restic = [line.split()[1] for line in calls if line.startswith("restic ")]
        self.assertEqual(restic, ["backup", "check", "forget"])
        self.assertIn("--keep-daily 7 --keep-weekly 4 --keep-monthly 6", calls[-1])

    def test_failures_never_prune(self):
        for failure in ("dump", "restore", "backup", "check"):
            with self.subTest(failure=failure):
                result, calls = self.run_backup(failure)
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse(any(line.startswith("restic forget") for line in calls))


if __name__ == "__main__":
    unittest.main()
