#!/usr/bin/env python3
"""Read an issue and its decisions. Exit 2 when implementation is pending."""
import argparse
import hashlib
import json
import subprocess


def revision(issue):
    fields = [issue["url"], issue["title"], issue.get("body") or ""]
    return hashlib.sha256(json.dumps(fields, ensure_ascii=False).encode()).hexdigest()


def evaluate(issue, comments):
    digest = revision(issue)
    reviewed = requested = False
    for comment in comments:
        user = comment["user"]
        command = (comment.get("body") or "").strip()
        if user["type"] == "User" and comment.get("author_association") in {"OWNER", "MEMBER", "COLLABORATOR"}:
            if command == f"/kiosco listo {digest}":
                reviewed = True
        if user["id"] == 36641255 and command == f"/kiosco implementar {digest}":
            requested = True
    ready = reviewed and requested and issue["state"] == "open" and "pull_request" not in issue
    return {"revision": digest, "revisado": reviewed, "implementacion_solicitada": requested, "listo": ready}


def api(path):
    return json.loads(subprocess.check_output(["gh", "api", path]))


def comments_for(path):
    page = 1
    while True:
        entries = api(f"{path}/comments?per_page=100&page={page}")
        yield from entries
        if len(entries) < 100:
            return
        page += 1


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("repo", choices=["Brianzrte/kiosco-app", "Brianzrte/kiosco-app-frontend"])
    parser.add_argument("issue", type=int)
    parser.add_argument("--require-ready", action="store_true")
    args = parser.parse_args()
    path = f"repos/{args.repo}/issues/{args.issue}"
    comments = list(comments_for(path))
    result = evaluate(api(path), comments)
    print(json.dumps(result, indent=2))
    if args.require_ready and not result["listo"]:
        raise SystemExit(2)
