#!/usr/bin/env python3
"""Rebuild manifest.json for files in this directory (abplayer/media).

Groups media by subfolder. A same-basename .vtt or .srt is the subtitle
(.vtt wins). An optional Chinese track is basename.zh.vtt or .zh.srt.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
AUDIO = {".mp3", ".m4a", ".wav", ".ogg"}
VIDEO = {".mp4", ".webm"}
SKIP = {"manifest.json", "build_manifest.py"}
# Book order. Filenames stay unchanged so existing ?m= deep links keep working.
# Anything not listed sorts after these, then by path.
CHAPTER_ORDER = (
    "my_favourite_toy_shop",
    "the_party",
    "at_the_doctors",
    "uncle_charlies_hotel",
    "from_the_countryside_to_the_jungle",
    "the_weather",
    "our_town",
    "dreaming_of_holidays",
)


def sort_key(path: str) -> tuple:
    stem = path.split("/")[-1].rsplit(".", 1)[0]
    try:
        rank = CHAPTER_ORDER.index(stem)
    except ValueError:
        rank = len(CHAPTER_ORDER)
    return (rank, path)


def pick(existing: set[str], candidates: list[str]) -> str | None:
    for candidate in candidates:
        if candidate in existing:
            return candidate
    return None


def build(paths: list[str]) -> dict:
    existing = set(paths)
    groups: dict[str, list] = {}
    for path in sorted(existing):
        name = path.split("/")[-1]
        if name in SKIP or name.startswith("."):
            continue
        ext = "." + name.rsplit(".", 1)[1].lower() if "." in name else ""
        if ext in VIDEO:
            kind = "video"
        elif ext in AUDIO:
            kind = "audio"
        else:
            continue
        dir_name = path.rsplit("/", 1)[0] if "/" in path else ""
        stem = name[: -len(ext)]
        prefix = (dir_name + "/") if dir_name else ""
        item = {
            "path": path,
            "name": name,
            "kind": kind,
            "subtitle": pick(existing, [prefix + stem + ".vtt", prefix + stem + ".srt"]),
            "zh": pick(existing, [prefix + stem + ".zh.vtt", prefix + stem + ".zh.srt"]),
        }
        groups.setdefault(dir_name, []).append(item)
    return {
        "groups": [
            {"dir": directory, "items": sorted(groups[directory], key=lambda it: sort_key(it["path"]))}
            for directory in sorted(groups)
        ]
    }


def collect() -> list[str]:
    paths = []
    for path in ROOT.rglob("*"):
        if path.is_file():
            paths.append(path.relative_to(ROOT).as_posix())
    return paths


def main() -> None:
    text = json.dumps(build(collect()), ensure_ascii=False, indent=2) + "\n"
    (ROOT / "manifest.json").write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
