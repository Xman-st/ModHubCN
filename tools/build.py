"""Validate both source dictionaries and build the single script used by MintCat."""

import argparse
import io
import json
import re
import sys
import tempfile
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PROTECTED = {
    "scout", "engineer", "driller", "gunner", "bosco", "molly", "doretta",
    "steeve", "bet-c", "rival tech drone",
}
EDGE = re.compile(r"^[\s\ufeff\u2190-\u21ff]+|[\s\ufeff\u2190-\u21ff]+$")
ZERO_WIDTH = re.compile(r"[\u200b\u200c\u200d\ufeff]")
# Mirror dynamicTranslation() in src/main.js so a translation cannot feed
# a rule on the next scan (e.g. mapping "版本: 1" back to "Version: 1").
DYNAMIC = re.compile(
    r"Version: |Active HUD overlay: .+|Start selected mission|\(Current: [0-9]+\)$|"
    r"Room Viewer \([0-9]+-[0-9]+\)$|Showing [0-9]+ out of [0-9]+$"
)


def unique_object(pairs):
    # A normal json.load() silently discards all but the last duplicate.
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate key {key!r}")
        if not isinstance(value, str):
            raise ValueError(f"expected a string for {key!r}")
        result[key] = value
    return result


def load_dict(path):
    try:
        data = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_object)
        if not isinstance(data, dict):
            raise ValueError("expected one flat JSON object")
        return data
    except ValueError as error:
        raise ValueError(f"{path.name} - {error}") from error


def core_text(text):
    return EDGE.sub("", text.replace("\u00a0", " "))


def validate(ui, mod_names):
    sources = (("ui.json", ui), ("mod_names.json", mod_names))
    index = {}
    for filename, table in sources:
        for key, value in table.items():
            where = f"{filename} {key!r}"
            for field, text in (("key", key), ("value", value)):
                invisible = ZERO_WIDTH.search(text)
                if invisible:
                    point = ord(invisible.group())
                    raise ValueError(f"{where} - zero-width character in {field} (U+{point:04X})")
                if not text or text != text.strip():
                    raise ValueError(f"{where} - empty or untrimmed {field}")
                if re.search(r"[\0\ud800-\udfff]", text):
                    raise ValueError(f"{where} - invalid character in {field}")

            for line in key.splitlines():
                # Protect decorated labels too, but allow e.g. "Scout Speed Bost".
                label = re.sub(r"^[\W_]+|[\W_]+$", "", line)
                if " ".join(label.lower().split()) in PROTECTED:
                    raise ValueError(f"{where} - protected outline label")

            folded = core_text(key).lower()
            if folded != key.lower() or folded == "__proto__":
                raise ValueError(f"{where} - use a plain key without arrows, NBSP or __proto__")
            previous = index.get(folded)
            # Exact title vs exact list entry. No other case aliases are allowed.
            if previous is None:
                index[folded] = (filename, key)
            elif (previous, (filename, key)) != (("ui.json", "MOD HUB"), ("mod_names.json", "Mod Hub")):
                raise ValueError(f"{where} - conflicts with {previous[0]} {previous[1]!r}")

    # Check both lookup paths on the next scan. Reject chains at the first
    # link, including self-writes and cycles crossing dictionary boundaries.
    for filename, table in sources:
        for key, value in table.items():
            candidates = [value]
            if "\n" in value:
                candidates.extend(value.split("\n"))
            for candidate in candidates:
                text = core_text(candidate)
                hit = index.get(text.lower())
                if hit:
                    raise ValueError(f"{filename} {key!r} - output matches {hit[0]} {hit[1]!r}")
                if "\n" not in text and DYNAMIC.match(text):
                    raise ValueError(f"{filename} {key!r} - output matches a dynamic rule")


def render(template, ui, mod_names):
    lines = template.split("\n")
    for name, table in (("UI_DICT", ui), ("MOD_NAME_DICT", mod_names)):
        token = f"/*@{name}@*/"
        marker = f"var {name} = {token} {{}};"
        if template.count(token) != 1 or lines.count(marker) != 1:
            raise ValueError(f"src/main.js must have one complete line {marker!r}")
        # Insert data as a JSON literal, never as a regular expression replacement.
        literal = json.dumps(table, indent=2, ensure_ascii=False)
        literal = literal.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
        lines[lines.index(marker)] = f"var {name} = {literal};"
    return "\n".join(lines).encode("utf-8")


def make_zip(script):
    buffer = io.BytesIO()
    # ZipInfo defaults to 1980-01-01. Fix permissions and OS as well as time.
    entry = zipfile.ZipInfo("js/main.js")
    entry.create_system = 3
    entry.external_attr = 0o100644 << 16
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr(entry, script, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    return buffer.getvalue()


def output(path, data, check):
    if path.is_file() and path.read_bytes() == data:
        return
    if check:
        raise ValueError(f"{path.name} is missing or stale. Run pack.bat to rebuild.")
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = tempfile.NamedTemporaryFile(dir=path.parent, delete=False)
    try:
        with temp:
            temp.write(data)
        Path(temp.name).replace(path)
    finally:
        Path(temp.name).unlink(missing_ok=True)


def main(argv=None, root=ROOT):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lint", action="store_true", help="validate the two dictionaries only")
    parser.add_argument("--check", action="store_true", help="verify outputs without changing files")
    parser.add_argument("--zip", action="store_true", help="also generate or check ModHubCN.zip")
    args = parser.parse_args(argv)
    if args.lint and (args.check or args.zip):
        parser.error("--lint cannot be combined with --check or --zip")

    try:
        ui = load_dict(root / "dict/ui.json")
        mod_names = load_dict(root / "dict/mod_names.json")
        validate(ui, mod_names)
        print(f"Validated {len(ui)} UI entries and {len(mod_names)} mod names.")
        if args.lint:
            return 0

        template = (root / "src/main.js").read_text(encoding="utf-8-sig")
        script = render(template, ui, mod_names)
        outputs = {"mod/ModHubCN/js/main.js": script}
        if args.zip:
            outputs["ModHubCN.zip"] = make_zip(script)
        for name, data in outputs.items():
            output(root / name, data, args.check)
            print("Checked" if args.check else "Built", name)
        return 0
    except (OSError, ValueError) as error:
        print(f"Build failed - {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
