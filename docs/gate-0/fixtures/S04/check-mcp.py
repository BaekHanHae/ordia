"""Exercise the approved fixture through one local Codex client, without a model turn."""
from base64 import b64decode, b64encode
import hashlib
import json
import os
from pathlib import Path
import select
import shutil
import subprocess
from tempfile import TemporaryDirectory
import time

fixture = Path(__file__).resolve().parent
work = fixture / "working"
evidence = fixture.parents[1] / "EVIDENCE" / "S04"
scratch_state = TemporaryDirectory(prefix="client-state-", dir=fixture)
state = Path(scratch_state.name)
node = shutil.which("node")
assert node
config_catalog_command = ["codex", "mcp", "list", "--json"]

def catalog():
    check = subprocess.run(config_catalog_command, cwd=work, capture_output=True, timeout=10, check=True)
    return json.loads(check.stdout)

def fingerprint(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()

global_before = catalog()
for item in global_before:
    assert all(c.isalnum() or c in "_-" for c in item["name"])
assert all(item["name"] != "gate0_probe" for item in global_before)
scoped = []
for item in global_before:
    transport = 'command="/usr/bin/false"' if item["transport"]["type"] == "stdio" else 'url="http://127.0.0.1:1"'
    scoped += ["-c", f'mcp_servers.{item["name"]}={{{transport},enabled=false}}']
fixture_args = ["-c", f"mcp_servers.gate0_probe.command={json.dumps(node)}",
                "-c", "mcp_servers.gate0_probe.enabled=true",
                "-c", f"mcp_servers.gate0_probe.args={json.dumps([str(work / 'gate0-probe.mjs')])}"]

class Client:
    def __init__(self, enabled):
        self.buffer = b""
        self.ident = 0
        self.process = subprocess.Popen(
            ["codex", "app-server", "--listen", "stdio://", "-c", "features.plugins=false",
             "-c", "analytics.enabled=false", "-c", f"sqlite_home={json.dumps(str(state))}",
             "-c", f"log_dir={json.dumps(str(state))}", *scoped, *(fixture_args if enabled else [])],
            cwd=work, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        )
        self.call("initialize", {"clientInfo": {"name": "gate0_fixture", "version": "1.0.0"},
                                 "capabilities": {"experimentalApi": True}})
        self.send({"method": "initialized"})

    def send(self, payload):
        self.process.stdin.write(json.dumps(payload).encode() + b"\n")
        self.process.stdin.flush()

    def call(self, method, params):
        self.ident += 1
        self.send({"id": self.ident, "method": method, "params": params})
        deadline = time.monotonic() + 15
        while True:
            if b"\n" not in self.buffer:
                wait = deadline - time.monotonic()
                if wait <= 0 or not select.select([self.process.stdout], [], [], wait)[0]:
                    raise TimeoutError(method)
                data = os.read(self.process.stdout.fileno(), 8192)
                if not data:
                    raise RuntimeError(f"{method}: local client exited ({self.process.poll()}): "+self.process.stderr.read(1800).decode(errors="replace"))
                self.buffer += data
                continue
            line, self.buffer = self.buffer.split(b"\n", 1)
            response = json.loads(line)
            if response.get("id") != self.ident or "method" in response:
                continue
            if "error" in response:
                raise RuntimeError(f"{method}: {response['error']}")
            return response["result"]

    def close(self):
        try:
            self.process.stdin.close()
            self.process.wait(timeout=2)
        except subprocess.TimeoutExpired:
            self.process.terminate()
            self.process.wait(timeout=3)

def open_thread(client):
    thread = client.call("thread/start", {"cwd": str(work), "ephemeral": True,
                                         "approvalPolicy": "never", "sandbox": "workspace-write"})
    return thread["thread"]["id"], {key: thread.get(key) for key in ("model","modelProvider","reasoningEffort","approvalPolicy")}

def local_flow(client):
    def read(name):
        return b64decode(client.call("fs/readFile", {"path": str(work/name)})["dataBase64"], validate=True)
    assert b"Count CSV lesson rows" in read("BRIEF.md")
    lines = read("items.csv").decode().splitlines()
    assert lines == ["lesson,score", "reading,86", "math,81"]
    assert read("scratch.md") == b"Local check: pending\n"
    expected = f"Local check: {len(lines)-1}\n".encode()
    client.call("fs/writeFile", {"path": str(work/"scratch.md"), "dataBase64": b64encode(expected).decode()})
    assert read("scratch.md") == expected
    return expected.decode().strip()

results = {}
checkpoint = evidence / "mcp-lifecycle.json"
original = b"Local check: pending\n"
for label, enabled in (("before", False), ("during", True), ("after", False)):
    assert (work/"scratch.md").read_bytes() == original
    client = None
    try:
        client = Client(enabled)
        thread_id, settings = open_thread(client)
        listed = client.call("mcpServerStatus/list", {"threadId": thread_id})
        assert listed.get("nextCursor") is None
        data = listed["data"]
        names = sorted(item["name"] for item in data)
        info = {"scoped_catalog": names, "client_settings": settings}
        if enabled:
            probe = next(item for item in data if item["name"] == "gate0_probe")
            assert "ping" in probe["tools"]
            reply = client.call("mcpServer/tool/call", {"server": "gate0_probe", "threadId": thread_id, "tool": "ping", "arguments": {}})
            assert reply.get("isError") is not True
            assert any(v.get("text") == "gate0-ok" for v in reply["content"])
            info["actual_tool_reply"] = reply
        else:
            assert "gate0_probe" not in names
            info["local_read_edit_verify"] = local_flow(client)
        results[label] = info
        checkpoint.write_text(json.dumps(results, indent=2) + "\n")
    finally:
        if client is not None:
            client.close()
        (work/"scratch.md").write_bytes(original)

assert results["before"]["scoped_catalog"] == results["after"]["scoped_catalog"]
assert sorted(results["before"]["scoped_catalog"] + ["gate0_probe"]) == results["during"]["scoped_catalog"]
assert results["before"]["client_settings"] == results["during"]["client_settings"] == results["after"]["client_settings"]
global_after = catalog()
results["base_config"] = {"sha256_before": fingerprint(global_before), "sha256_after": fingerprint(global_after),
                           "unrelated_config_unchanged": global_before == global_after}
assert global_before == global_after
checkpoint.write_text(json.dumps(results, indent=2) + "\n")
print("Scoped add, actual tool call, scoped remove, global config equality and identical client local flow verified")

scratch_state.cleanup()
