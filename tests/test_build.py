"""Dictionary and packaging regressions. Run from the repository root with -B."""

import io
import json
import tempfile
import unittest
import zipfile
from contextlib import redirect_stderr, redirect_stdout
from itertools import product
from pathlib import Path

from tools import build


HERE = Path(__file__).resolve().parent
UI_MARKER = "var UI_DICT = /*@UI_DICT@*/ {};"
NAME_MARKER = "var MOD_NAME_DICT = /*@MOD_NAME_DICT@*/ {};"
TEMPLATE = UI_MARKER + "\n" + NAME_MARKER + "\n"


class DictionaryTests(unittest.TestCase):
    def test_mod_integration_belongs_only_to_mod_names(self):
        ui = build.load_dict(build.ROOT / "dict/ui.json")
        names = build.load_dict(build.ROOT / "dict/mod_names.json")
        self.assertNotIn("Mod Integration", ui)
        self.assertEqual(names["Mod Integration"], "模组集成")

    def test_strict_flat_json_and_duplicates_before_dictionary_conversion(self):
        with tempfile.TemporaryDirectory(dir=HERE) as folder:
            path = Path(folder) / "ui.json"
            for data in (
                b'{"A":"1","A":"2"}', b'{"A":"1","\\u0041":"1"}',
                b'{"A":"1",}', b'{"A":42}', b'{"A":null}', b'{"A":true}',
                b'{"A":{"nested":"value"}}', b'{"A":[]}', b'{"A":NaN}', b'[]',
                b'\xef\xbb\xbf{}', b'{"A":"\xff"}',
            ):
                with self.subTest(data=data), self.assertRaisesRegex(ValueError, "ui.json"):
                    path.write_bytes(data)
                    build.load_dict(path)

    def test_invalid_or_unreachable_keys_and_values(self):
        for key, value in (
            ("", "译文"), ("A ", "译文"), ("\ufeffA", "译文"), ("A\u00a0B", "译文"),
            ("← A →", "译文"), ("__proto__", "译文"), ("A", ""), ("A", " 译文"),
            ("A", "译文\n"), ("A", "\ud800"), ("A", "译\0文"),
        ):
            with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                build.validate({key: value}, {})

    def test_zero_width_characters_after_json_decoding(self):
        files = ("ui.json", "mod_names.json")
        fields = ("key", "value")
        for table, field, char, position, escaped in product(
            (0, 1), (0, 1), "\u200b\u200c\u200d\ufeff", (0, 1, 2), (False, True)
        ):
            point = f"U+{ord(char):04X}"
            with self.subTest(file=files[table], field=fields[field], code=point,
                              position=position, escaped=escaped):
                pair = ["AB", "译文"]
                text = pair[field]
                pair[field] = text[:position] + char + text[position:]
                raw = json.dumps({pair[0]: pair[1]}, ensure_ascii=escaped)
                tables = [{}, {}]
                tables[table] = json.loads(raw, object_pairs_hook=build.unique_object)
                with self.assertRaises(ValueError) as error:
                    build.validate(*tables)
                for part in (files[table], fields[field], point):
                    self.assertIn(part, str(error.exception))

    def test_resistance_label_must_use_the_clean_dictionary_key(self):
        key = "Scales values based on enemy resistance specified by difficulty settings"
        build.validate({key: "测试译文"}, {})
        copied = key.replace("based", "\u200b\u200bbased")
        with self.assertRaisesRegex(ValueError, r"ui\.json .*key.*U\+200B"):
            build.validate({copied: "测试译文"}, {})

    def test_only_the_two_exact_mod_hub_spellings_may_overlap(self):
        build.validate({"MOD HUB": "模组中心"}, {"Mod Hub": "模组中心"})
        for ui, names in (
            ({"Base": "基础", "BASE": "基础"}, {}),
            ({"Base": "基础"}, {"base": "基准"}),
            ({"Base": "基础"}, {"Base": "基础"}),
            ({"Mod Hub": "标题"}, {"MOD HUB": "名称"}),
            ({"MOD HUB": "标题"}, {"MOD HUB": "名称"}),
            ({"MOD HUB": "标题"}, {"Mod Hub": "名称", "mod hub": "其他"}),
            ({"MOD HUB": "标题", "Mod Hub": "名称"}, {}),
        ):
            with self.subTest(ui=ui, names=names), self.assertRaisesRegex(ValueError, "conflicts"):
                build.validate(ui, names)

    def test_protected_labels_include_embedded_lines_and_wrappers(self):
        labels = ("SCOUT", "ENGINEER", "DRILLER", "GUNNER", "BOSCO", "MOLLY",
                  "DORETTA", "STEEVE", "BET-C", "RIVAL TECH DRONE")
        for label in labels:
            for key in (label, label.title(), f"← {label} →", f"[{label}]", f"Title\r\n>> {label}"):
                with self.subTest(key=key), self.assertRaisesRegex(ValueError, "protected"):
                    build.validate({}, {key: "空白"})
        build.validate({"Scout Speed Bost": "侦察兵加速", "Show Bosco's damage": "显示 Bosco 的伤害"}, {})

    def test_no_self_replacement_chains_or_cycles_on_later_scans(self):
        for ui, names in (
            ({"Mod Hub 界面": "Mod Hub 界面"}, {}),
            ({"Base": "BASE"}, {}),
            ({"Base": "→ bAsE ←"}, {}),
            ({"A": "B", "B": "C"}, {"C": "a"}),
            ({"A": "已译\r\n← B →"}, {"b": "名字"}),
            ({"A": "A\u00a0B", "A B": "译文"}, {}),
            ({"版本: 1.0": "Version: 1.0"}, {}),
            ({"A": "已译\n→ Showing 2 out of 3"}, {}),
            ({"A": "Room Viewer (1-3)"}, {}),
            ({"A": "Start selected mission (5)"}, {}),
            ({"A": "(Current: 1)"}, {}),
        ):
            with self.subTest(ui=ui, names=names), self.assertRaisesRegex(ValueError, "output matches"):
                build.validate(ui, names)

    def test_active_hud_overlay_output_requires_exact_prefix_and_name(self):
        for value in ("Active HUD overlay: Default", "已译\r\n← Active HUD overlay: My HUD →"):
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "output matches a dynamic rule"):
                build.validate({"A": value}, {})
        for value in ("当前 HUD 覆盖层: 默认", "Active HUD overlay:", "Active HUD overlay:Default",
                      "Active HUD Overlay: Default", "说明 Active HUD overlay: Default"):
            with self.subTest(value=value):
                build.validate({"A": value}, {})

    def test_template_requires_one_whole_line_per_marker(self):
        for invalid in (UI_MARKER, NAME_MARKER, TEMPLATE * 2, " " + TEMPLATE, TEMPLATE + "/*@UI_DICT@*/"):
            with self.subTest(template=invalid), self.assertRaisesRegex(ValueError, "complete line"):
                build.render(invalid, {}, {})

    def test_dictionary_values_are_literals_not_template_replacements(self):
        ui = {'Quoted "name"': NAME_MARKER + '\r\n"$1" \\1 \u2028\u2029'}
        rendered = build.render(TEMPLATE, ui, {"Name": "名称"}).decode("utf-8")
        self.assertNotIn("\u2028", rendered)
        self.assertNotIn("\u2029", rendered)
        first, second = rendered.split(";\nvar MOD_NAME_DICT = ")
        self.assertEqual(json.loads(first[len("var UI_DICT = "):]), ui)
        self.assertEqual(json.loads(second[:-2]), {"Name": "名称"})


class BuildTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory(dir=HERE)
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        (self.root / "dict").mkdir()
        (self.root / "src").mkdir()
        self.ui = self.root / "dict/ui.json"
        self.ui.write_bytes(b'{"Home":"Example"}')
        (self.root / "dict/mod_names.json").write_bytes(b"{}")
        self.src = self.root / "src/main.js"
        self.src.write_bytes(TEMPLATE.replace("\n", "\r\n").encode())
        self.script = self.root / "mod/ModHubCN/js/main.js"
        self.package = self.root / "ModHubCN.zip"

    def invoke(self, *args, status=0):
        with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()) as errors:
            self.assertEqual(build.main(args, root=self.root), status, errors.getvalue())

    def test_lint_and_check_are_read_only_and_default_writes_only_js(self):
        self.invoke("--lint")
        self.invoke("--check", status=1)
        self.assertFalse(self.script.exists())
        self.invoke()
        self.invoke("--check")
        self.assertFalse(self.package.exists())
        self.script.write_bytes(b"stale")
        self.invoke("--check", status=1)
        self.assertEqual(self.script.read_bytes(), b"stale")

    def test_repeatable_zip_with_one_script_across_source_line_endings(self):
        self.invoke("--zip")
        expected = self.package.read_bytes()
        with zipfile.ZipFile(self.package) as archive:
            self.assertEqual(archive.namelist(), ["js/main.js"])
            script = archive.read("js/main.js")
            self.assertEqual(script, self.script.read_bytes())
            self.assertNotIn(b"\r", script)
            self.assertIn(b'"Home": "Example"', script)
        self.src.write_bytes(TEMPLATE.encode())
        self.invoke("--check", "--zip")
        self.package.write_bytes(b"stale")
        self.invoke("--check", "--zip", status=1)
        self.assertEqual(self.package.read_bytes(), b"stale")
        self.invoke("--zip")
        self.assertEqual(self.package.read_bytes(), expected)

    def test_invalid_dictionary_does_not_replace_good_outputs(self):
        self.invoke("--zip")
        previous = (self.script.read_bytes(), self.package.read_bytes())
        self.ui.write_bytes(b'{"Home":"Home"}')
        self.invoke("--zip", status=1)
        self.assertEqual((self.script.read_bytes(), self.package.read_bytes()), previous)
