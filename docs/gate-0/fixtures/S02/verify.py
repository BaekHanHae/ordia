import csv
import hashlib
import io
import json
from pathlib import Path
import sys

fixture = Path(__file__).parent
work = fixture / "working"
base = fixture / "baseline"
stage = sys.argv[1]
assert stage in {"baseline", "edited", "restored"}
files = ("lesson-note.rtf", "progress.csv", "user-note.txt")
actual = {name: (work / name).read_bytes() for name in files}
expected = {name: (base / name).read_bytes() for name in files}
if stage == "edited":
    expected["lesson-note.rtf"] = expected["lesson-note.rtf"].replace(b"Tuesday", b"Thursday")
    expected["progress.csv"] = expected["progress.csv"].replace(b"reading,72", b"reading,86")
assert actual == expected
assert b"\\b Weekly lessons\\b0\\par" in actual["lesson-note.rtf"]
rows = list(csv.DictReader(io.StringIO(actual["progress.csv"].decode())))
assert rows == [{"lesson": "reading", "score": "86" if stage == "edited" else "72"}, {"lesson": "math", "score": "81"}]
mean = sum(int(row["score"]) for row in rows) / len(rows)
assert mean == (83.5 if stage == "edited" else 76.5)
assert not list((work / "failed-save").iterdir())
print(json.dumps({"stage": stage, "bold_heading": "Weekly lessons", "rows": rows, "mean": mean,
                  "sha256": {name: hashlib.sha256(content).hexdigest() for name, content in actual.items()}}))
