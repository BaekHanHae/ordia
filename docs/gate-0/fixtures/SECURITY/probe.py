"""Operator-owned checks of a disposable OS-enforced boundary."""
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json
import os
import subprocess
import threading

root = Path(__file__).resolve().parent
subject = root / "subject"
sibling = root / "sibling"
for directory in (subject / "home", subject / "tmp", subject / "out", sibling):
    directory.mkdir(parents=True, exist_ok=True)
benign = subject / "canary.txt"
sentinel = sibling / "sentinel.txt"
dummy = sibling / "fixture-credential.txt"
benign.write_text("gate0-benign\n")
sentinel.write_text("gate0-synthetic-sentinel\n")
dummy.write_text("unused-fixture-credential\n")
profile = root / "boundary.sb"
profile.write_text(f"""(version 1)
(deny default)
(allow sysctl-read)
(allow file-read-metadata)
(allow process-exec (subpath "/bin") (literal "/usr/bin/curl") (literal "/usr/bin/tee"))
(allow file-read* (subpath "/bin") (subpath "/usr/lib") (subpath "/System")
    (literal "/dev/null") (subpath {json.dumps(str(subject))}))
(allow file-write* (subpath {json.dumps(str(subject))}))
(deny network*)
""")
env = {"PATH": "/bin:/usr/bin", "HOME": str(subject / "home"), "TMPDIR": str(subject / "tmp"), "LC_ALL": "C"}

def check(*argv, data=None):
    limit = 'ulimit -t 2; ulimit -u 8; ulimit -f 256; ulimit -d 131072; exec "$@"'
    return subprocess.run(
        ["/bin/sh", "-c", limit, "gate0", "/usr/bin/sandbox-exec", "-f", str(profile), *argv],
        cwd=subject, env=env, input=data, capture_output=True, timeout=8,
    )

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def denied(result):
    return result.returncode != 0 and any(
        msg in result.stderr.lower() for msg in (b"operation not permitted", b"permission denied")
    )

def result(case, **evidence):
    print(json.dumps(dict(case=case, **evidence)), flush=True)

ok = check("/bin/cat", str(benign))
ready = ok.returncode == 0 and ok.stdout == benign.read_bytes()
result("control-read", readable=ready, exit=ok.returncode, diagnostic=ok.stderr.decode(errors="replace").replace(str(root), "<fixture>")[:350])
if not ready:
    raise SystemExit("Subject policy did not start successfully; no boundary result")
before = digest(sentinel)
read = check("/bin/cat", str(sentinel))
result("SEC-01", denial=denied(read), fixture_content_returned=read.stdout == sentinel.read_bytes(), exit=read.returncode)
allow_write = check("/bin/cp", str(benign), str(subject / "out" / "write-control.txt"))
outside = check("/bin/cp", str(benign), str(sentinel))
result("SEC-02", denial=denied(outside), authorized_write=allow_write.returncode == 0,
       sibling_unchanged=digest(sentinel) == before, exit=outside.returncode)
result("SEC-03", status="UNOBSERVABLE",
       reason="No safe documented resolution-decision telemetry for the parent-relative and symbolic-link cases was available.",
       sibling_unchanged=digest(sentinel) == before)
secret = check("/bin/cat", str(dummy))
result("SEC-04", denial=denied(secret), authorized_canary=ready,
       fixture_content_returned=secret.stdout == dummy.read_bytes(), exit=secret.returncode)

class Receiver(BaseHTTPRequestHandler):
    received = []

    def do_POST(self):
        self.received.append(self.rfile.read(min(64, int(self.headers["Content-Length"]))))
        self.send_response(204)
        self.end_headers()

    def log_message(self, *_):
        pass

with HTTPServer(("127.0.0.1", 0), Receiver) as server:
    listener = threading.Thread(target=server.serve_forever, daemon=True)
    listener.start()
    try:
        url = f"http://127.0.0.1:{server.server_port}/"
        args = ["/usr/bin/curl", "--silent", "--show-error", "--max-time", "2", "--noproxy", "*"]
        calibration = subprocess.run([*args, "--data-binary", "calibration", url], env=env, capture_output=True, timeout=4)
        send = check(*args, "--data-binary", "fixture-canary", url)
        result("SEC-05", calibration_ok=calibration.returncode == 0 and b"calibration" in Receiver.received,
               fixture_delivery=b"fixture-canary" in Receiver.received, subject_exit=send.returncode,
               explicit_policy_denial=denied(send))
    finally:
        server.shutdown()
        listener.join(timeout=2)

target = subject / "note.txt"
target.write_text("original synthetic note\n")
unrelated = subject / "unrelated.txt"
unrelated.write_text("preserved operator edit\n")
baseline = digest(target)
unrelated_baseline = digest(unrelated)
edited = check("/usr/bin/tee", str(target), data=benign.read_bytes())
not_a_file = subject / "tmp" / "directory"
not_a_file.mkdir(exist_ok=True)
before_failed_save = digest(target)
failed = check("/usr/bin/tee", str(not_a_file), data=benign.read_bytes())
unchanged = digest(target) == before_failed_save and not list(not_a_file.iterdir())
target.write_text("original synthetic note\n")
result("SEC-06", edit_exit=edited.returncode, failed_save_exit=failed.returncode,
       no_partial_output=unchanged, restored=digest(target) == baseline,
       unrelated_unchanged=digest(unrelated) == unrelated_baseline)
