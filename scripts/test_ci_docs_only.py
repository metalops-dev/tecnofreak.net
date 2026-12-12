import subprocess
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("ci-docs-only.py")


class DocsOnlyTest(unittest.TestCase):
    def classify(self, *paths):
        result = subprocess.run(
            ["python3", str(SCRIPT)], input=b"\0".join(paths), capture_output=True, check=True
        )
        return result.stdout.strip()

    def test_documentation_only(self):
        self.assertEqual(self.classify(b"README.md", b"docs/guide.md"), b"true")
        self.assertEqual(self.classify(b"openwiki/architecture/index.md"), b"true")

    def test_requires_validation(self):
        for paths in ((), (b"src/app.ts",), (b"docs/guide.md", b"pnpm-lock.yaml"),
                      (b"openwiki/.last-update.json",), (b".github/workflows/ci.yml",)):
            with self.subTest(paths=paths):
                self.assertEqual(self.classify(*paths), b"false")


if __name__ == "__main__":
    unittest.main()
