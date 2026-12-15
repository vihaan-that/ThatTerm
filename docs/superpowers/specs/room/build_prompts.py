"""Stitch room-brief.md into the three.js one-shot prompt.

Usage: python3 docs/superpowers/specs/room/build_prompts.py
Writes prompt-threejs.md next to this file. Edit room-brief.md or the template, never the output.
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent
brief = (HERE / "room-brief.md").read_text()
# Drop the brief's own title line and its "how to edit" paragraph: the prompt has its own framing.
body = brief.split("## Mood", 1)[1]
brief_for_prompt = "## Mood" + body.split("## Bake-off", 1)[0].rstrip() + "\n"
template = (HERE / "prompt-threejs.template.md").read_text()
out = template.replace("{{ROOM_BRIEF}}", brief_for_prompt)
(HERE / "prompt-threejs.md").write_text(out)
print(f"wrote {HERE / 'prompt-threejs.md'} ({len(out):,} characters)")
