#!/usr/bin/env python3
"""Extract ```zev code blocks from docs/content/**/*.mdx and verify them with `zev check`."""

import glob
import os
import re
import subprocess
import sys
import tempfile


def main() -> int:
    zev_bin = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("ZEV_BIN", "zev")
    files = sorted(glob.glob("content/**/*.mdx", recursive=True))
    if not files:
        print("No MDX files found under content/", file=sys.stderr)
        return 1

    checked = 0
    failed = 0
    for path in files:
        text = open(path, encoding="utf-8").read()
        blocks = re.findall(r"```zev[^\n]*\n(.*?)```", text, re.S)
        for idx, block in enumerate(blocks, 1):
            checked += 1
            with tempfile.NamedTemporaryFile(
                suffix=".zev", mode="w", encoding="utf-8", delete=False
            ) as tf:
                tf.write(block)
                tmp_path = tf.name
            try:
                res = subprocess.run(
                    [zev_bin, "check", tmp_path],
                    capture_output=True,
                    text=True,
                )
                if res.returncode != 0:
                    print(f"FAIL {path} block #{idx}:", file=sys.stderr)
                    print(res.stdout + res.stderr, file=sys.stderr)
                    failed += 1
                else:
                    print(f"OK   {path} block #{idx}")
            finally:
                os.unlink(tmp_path)

    print(f"Checked {checked} Zev snippet(s), {failed} failed.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
