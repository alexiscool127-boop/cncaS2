#!/usr/bin/env python3
"""Rebuild Chrome/Firefox from the pinned official v0.9.12.14 release archives.

The published archive is authoritative: the repository's extension/ directory
predates the currently released online account integration.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import zipfile

EXPECTED = {
    "chrome": "63bf86e11d48bea6b92929fe4da89683ed8892222277a59488a85696cd9d9a51",
    "firefox": "59afffce8f9ab00ad1a199a242cacb6b8580a3b24a011359b244304f77d9ca61",
}
VERSION = "0.9.12.15"
ROOT = Path(__file__).resolve().parents[1]


def package(browser: str, baseline: Path, destination: Path):
    digest = hashlib.sha256(baseline.read_bytes()).hexdigest()
    if digest != EXPECTED[browser]:
        raise SystemExit(f"{browser}: baseline checksum mismatch: {digest}")
    target = destination / "unpacked" / browser
    target.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(baseline) as archive:
        for member in archive.infolist():
            # Avoid unexpected paths escaping the destination in archive input.
            if member.filename.startswith("/") or ".." in Path(member.filename).parts:
                raise SystemExit(f"Unsafe archive entry: {member.filename}")
            archive.extract(member, target)
    for overlay in [ROOT / "release-overlays" / "common", ROOT / "release-overlays" / browser]:
        for file in overlay.iterdir():
            if file.is_file():
                shutil.copy2(file, target / file.name)
    (target / "offline-notes.js").unlink(missing_ok=True)
    manifest = json.loads((target / "manifest.json").read_text())
    assert manifest["version"] == VERSION
    assert "ask-question" not in manifest["commands"]
    assert all((target / name).exists() for entry in manifest["content_scripts"] for name in entry["js"])
    out = destination / f"moodlesolver-{browser}-offline-passages-v{VERSION}.zip"
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for file in sorted(target.rglob("*")):
            if file.is_file():
                archive.write(file, file.relative_to(target).as_posix())
    print(f"{browser}: {out.name} ({out.stat().st_size} bytes, SHA256 {hashlib.sha256(out.read_bytes()).hexdigest()})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--baselines", type=Path, default=ROOT / "release-baselines")
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for browser in EXPECTED:
        package(browser, args.baselines / f"{browser}.zip", args.output)


if __name__ == "__main__":
    main()
