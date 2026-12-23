"""Make the downloadable game pack and six original browser screenshots.

Run after the game, browser tests and portable examples have been verified.
Only embed the whitelisted game, public documentation and generated saves.
"""
from base64 import b64encode
from hashlib import sha256
from html import escape
from io import BytesIO
import re
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import sys

ROOT = Path(__file__).resolve().parents[1]
GATE = ROOT / "artifacts/gate3"
PHASE = ROOT / "artifacts/phases/p7"
EXAMPLES = ROOT / ".work/councils"
GAME = "owb-texas-3d.html"


def require(condition, label):
    if not condition:
        raise ValueError(label)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def digest(data):
    return sha256(data).hexdigest()


def checked(path, expected):
    data = path.read_bytes()
    require(digest(data) == expected, "Mismatched artifact " + str(path.name))
    return data


def archive(path, data):
    """Use stable timestamps. Reopen the zip and compare each extracted file."""
    listing = "".join(f"{digest(data[k])}  {k}\n" for k in sorted(data))
    files = dict(data, **{"SHA256SUMS.txt": listing.encode()})
    tmp = path.with_suffix(".zip.part")
    with ZipFile(tmp, "w") as package:
        for name in sorted(files):
            require(not name.startswith("/") and ".." not in name.split("/"), name)
            info = ZipInfo(name, (2000, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            package.writestr(info, files[name], ZIP_DEFLATED, compresslevel=9)
    with ZipFile(tmp) as saved:
        require(saved.namelist() == sorted(files), "Unexpected ZIP entry")
        for name, payload in files.items():
            require(saved.read(name) == payload, name)
    tmp.replace(path)
    print(path.name, path.stat().st_size, "bytes", digest(path.read_bytes()))


def inline(path, mime):
    return "data:" + mime + ";base64," + b64encode(path.read_bytes()).decode("ascii")


def emphasis(text):
    return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", escape(text))


def field_guide(game_hash):
    """A small, script-free companion. Keep links relative to the extracted game."""
    decisions = read(PHASE / "decisions.json")
    require(decisions["sha256"] == game_hash, "Rerun the decision audit before packaging")
    guide = (ROOT / "GAMEPLAY.md").read_text(encoding="utf-8")
    lines = [line for line in guide.splitlines() if re.match(r"^\| \d{2} · ", line)]
    require(len(lines) == len(decisions["moments"]) == 10, "Expected ten illustrated guide entries")
    campaign = {"tex_bos": "Texan Brotherhood", "lon_star": "Lone Star",
                "shale": "Shale’s Army", "alamo": "Alamo Chapter",
                "austin": "Unity of Austin", "eden": "Eden"}
    arrow = ('<svg viewBox="0 0 20 20" class="arrow" aria-hidden="true">'
             '<path d="M1 10h17m-7-7 7 7-7 7"/></svg>')
    fonts, credits, entries = [], [], []
    for font in ("anton-400", "barlow-condensed-700", "barlow-semi-condensed-500",
                 "ibm-plex-mono-500"):
        family, weight = font.rsplit("-", 1)
        data = inline(ROOT / "vendor/fonts" / (font + ".woff2"), "font/woff2")
        fonts.append("@font-face{font-family:" + family + ";font-weight:" + weight +
                     ";font-display:swap;src:url(" + data + ") format('woff2')}")
        credits.append(escape((ROOT / "vendor/licenses" / (family + ".txt")).read_text("utf-8")))
    for i, (line, row) in enumerate(zip(lines, decisions["moments"]), 1):
        heading, action, outcome = (text.strip() for text in line.strip("|").split("|"))
        number, title = heading.split(" · ", 1)
        require(int(number) == i and re.fullmatch("[a-z0-9_]+", row["id"]), "Bad moment")
        name = escape(title)
        href = "play/" + GAME + "#play-" + row["id"]
        society = escape(campaign[row["origin"]])
        entries.append(
            f'<article class="entry"><span class="serial">{number}</span>'
            f'<div><h3>{name}</h3><small>{society} · Day {row["day"]}</small></div>'
            f'<div class="instructions"><p>{emphasis(action)}</p>'
            f'<details><summary><span class="show">Show consequences</span>'
            f'<span class="hide">Hide consequences</span></summary><p>{emphasis(outcome)}</p></details></div>'
            f'<a class="play" href="{href}" aria-label="Play {name}">Play {arrow}</a></article>')
    folder = ROOT / "artifacts/frontier/interface"
    replacements = {"FONTS": "\n".join(fonts), "LICENSES": "\n".join(credits),
                    "GAME": "play/" + GAME, "ENTRIES": "\n".join(entries), "ARROW": arrow,
                    "CHECK": game_hash[:12], "HERO": inline(folder / "iron-spur.jpg", "image/jpeg"),
                    "PLAN": inline(folder / "tex_bos-plan.jpg", "image/jpeg"),
                    "JUNE": inline(folder / "look-legend.jpg", "image/jpeg")}
    html = (ROOT / "docs/field-guide.template.html").read_text("utf-8")
    for token, data in replacements.items():
        html = html.replace("@@" + token + "@@", data)
    require("@@" not in html and len(html.encode()) < 1_000_000, "Check field guide size and tokens")
    return html.encode("utf-8")


def patrol_guide(build):
    """Keep every See on dial link on the same disk as the packaged game."""
    path = ROOT / "dist/first-patrols.html"
    receipt = read(PHASE / "opening/patrols-chromium.json")
    require(receipt["game"] == build, "Rerun the first patrols")
    content = checked(path, receipt["atlas"]).decode("utf-8")
    prefix = 'href="https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#'
    require(content.count(prefix) == 40 and content.count('>Wiki flag</span></a>') == 39,
            "Check the nation and tutorial links")
    return content.replace(prefix, 'href="' + GAME + '#').encode("utf-8")


def patrol_pack(out):
    report = read(GATE / "report.json")
    require(report["pass"] and report["offline"] and report["transport"] == "file:", "Playthrough failed")
    build = report["sha256"]
    content = checked(ROOT / "dist" / GAME, build)
    out.mkdir(exist_ok=True, parents=True)
    archive(out / "texas-starts.zip", {GAME: content, "first-patrols.html": patrol_guide(build)})


def terminal_handbook():
    text = (ROOT / "docs/TERMINAL.md").read_text("utf-8").split("## Implementation")[0]
    text = re.sub(r"https://[^/]+\.chatgpt\.site/#nations", "play/" + GAME + "#nations", text)
    text = re.sub(r"https://[^/]+\.chatgpt\.site/first-patrols\.html", "play/first-patrols.html", text)
    require("PROLOGUE.md" not in text and "https://" not in text, "Check the offline terminal links")
    return text.encode("utf-8")


def main(out, samples_only=False):
    report = read(GATE / "report.json")
    require(report["pass"] and report["offline"] and report["transport"] == "file:", "Playthrough failed")
    expected = report["sha256"]
    payload = checked(ROOT / "dist" / GAME, expected)
    checked(EXAMPLES / "play" / GAME, expected)
    manifest, trials = read(EXAMPLES / "manifest.json"), read(PHASE / "examples.json")
    require(manifest["game"] == trials["game"] == trials["sha256"] == expected, "Rerun examples")
    require(len(manifest["saves"]) == 8 and len(trials["trials"]) == 13, "Missing trial")
    require(not (trials["warnings"] or trials["errors"] or trials["requests"]), "Example browser failure")
    saves = {"START-HERE.txt": (ROOT / "docs/START-HERE.txt").read_bytes()}
    for example in manifest["saves"]:
        file = example["file"]
        require(Path(file).name == file and file.endswith(".owb-save.json"), file)
        key = "saves/" + file
        require(key not in saves, "Duplicate file " + file)
        runs = [x for x in trials["trials"] if x["file"] == file]
        require(all(r["imported"] == example["hash"] for r in runs), "Import " + file)
        require(len({r["after"] for r in runs}) == (2 if example["council"] else 1), "Branch " + file)
        saves[key] = checked(EXAMPLES / key, example["sha256"])
    if samples_only:
        out.mkdir(exist_ok=True, parents=True)
        pack = out / "texas-saves.zip"
        archive(pack, saves)
        receipt = {
            "game": expected, "sha256": digest(pack.read_bytes()), "bytes": pack.stat().st_size,
            "guide": digest(saves["START-HERE.txt"]), "saves": manifest["saves"]
        }
        (out / "sample-pack.json").write_text(
            json.dumps(receipt, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        return
    guide = (ROOT / "GAMEPLAY.md").read_text(encoding="utf-8").split("## Reproduce the checks")[0]
    advisors = (ROOT / "ADVISORS.md").read_text(encoding="utf-8").split("## Scope and evidence")[0]
    advisors = re.sub(r"https://[^/)]+/(?:studio\.html#|models\.html#legends/|#)", "play/" + GAME + "#", advisors)
    require("artifacts/" not in advisors and "https://" not in advisors and advisors.count("play/" + GAME + "#") == 15,
            "Use offline links in the advisor handbook")
    challenge = campaign_bonus(expected)
    advisors += ("## Four positions in Eden\n\n"
                 "Read the [challenge route](Eden/START-HERE.txt) or open **Thirteen Promises** "
                 "in the field guide. Export your current campaign before importing a position.\n")
    game = {**saves, **challenge, "play/" + GAME: payload, "GAMEPLAY.md": guide.encode(),
            "ADVISORS.md": advisors.encode(),
            "TERMINAL.md": terminal_handbook(),
            "play/first-patrols.html": patrol_guide(expected),
            "Portraits.jpg": checked(ROOT / "artifacts/frontier/crew-portraits.jpg",
                                     read(PHASE / "register/portraits.json")["sha256"]),
            "Roster.jpg": checked(ROOT / "artifacts/frontier/crew-register.jpg",
                                  read(PHASE / "register/roster.json")["sha256"]),
            "SOURCES.md": (ROOT / "SOURCES.md").read_bytes(),
            "FIELD-GUIDE.html": field_guide(expected)}
    require("## Reproduce the checks" not in guide and "artifacts/" not in guide,
            "Player guide includes references outside the pack")
    pictures = {}
    for name in report["required"]:
        require(Path(name).name == name and name.endswith(".png"), name)
        record = report["pictures"][Path(name).stem]
        require((record["width"], record["height"]) == (1366, 768), name)
        pictures[name] = checked(GATE / name, record["sha256"])
    require(len(pictures) == 6, "Expected six photographs")
    out.mkdir(exist_ok=True, parents=True)
    archive(out / "texas-field-pack.zip", game)
    archive(out / "texas-saves.zip", saves)
    archive(out / "texas-screenshots.zip", pictures)


def campaign_bonus(build):
    """Copy just the verified four positions and their route into the full field pack."""
    receipt = read(PHASE / "advisors/promises-pack.json")
    proof = read(PHASE / "advisors/thirteen-promises.json")
    record = proof["manifest"]
    require(proof["pass"] and record["game"] == build, "Refresh the Eden campaign test")
    require(proof["imports"] == [row["hash"] for row in record["saves"]], "Missing playthrough")
    require([r["day"] for r in record["saves"]] == [40, 40, 51, 155], "Wrong Eden saves")
    require(receipt["saves"] == [row["sha256"] for row in record["saves"]], "Changed positions")
    payload = checked(ROOT / "artifacts/frontier/thirteen-promises.zip", receipt["sha256"])
    files = {}
    with ZipFile(BytesIO(payload)) as saved:
        for i, row in enumerate(record["saves"], 1):
            name = row["file"]
            require(re.fullmatch(rf"0{i}-[a-z-]+\.owb-save\.json", name), name)
            data = saved.read(name)
            require(digest(data) == row["sha256"], name)
            files["Eden/" + name] = data
        text = checked(ROOT / "docs/THIRTEEN-PROMISES.txt", receipt["guide"])
        require(saved.read("START-HERE.txt") == text, "Changed route")
        files["Eden/START-HERE.txt"] = text
    return files


def promises(out):
    """Only include these four recreated positions. Never scan for user saves."""
    source = ROOT / ".work/thirteen-promises"
    proof = read(PHASE / "advisors/thirteen-promises.json")
    record = read(source / "record.json")
    require(proof["pass"] and record == proof["manifest"], "Replay the radio challenge first")
    checked(ROOT / "dist" / GAME, record["game"])
    require(not any(proof[k] for k in ["errors", "warnings", "requests"]), "Browser trial failed")
    require(proof["imports"] == [entry["hash"] for entry in record["saves"]], "Unverified import")
    require([r["day"] for r in record["saves"]] == [40, 40, 51, 155], "Wrong campaign")
    files = {"START-HERE.txt": (ROOT / "docs/THIRTEEN-PROMISES.txt").read_bytes()}
    for idx, row in enumerate(record["saves"], 1):
        name = row["file"]
        require(re.fullmatch(f"0{idx}-[a-z-]+\\.owb-save\\.json", name), "Unrecognized sample")
        files[name] = checked(source / name, row["sha256"])
    out.mkdir(exist_ok=True, parents=True)
    archive(out / "thirteen-promises.zip", files)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--samples":
        main(Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / ".work/pack", samples_only=True)
    elif len(sys.argv) > 1 and sys.argv[1] == "--patrols":
        patrol_pack(Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / ".work/pack")
    elif len(sys.argv) > 1 and sys.argv[1] == "--promises":
        promises(Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / ".work/pack")
    else:
        main(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / ".work/pack")
