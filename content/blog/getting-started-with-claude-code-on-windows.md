---
title: "Getting Started with Claude Code on Windows"
date: "2025-11-28"
excerpt: "Tips and tricks to make the most of Claude Code on Windows, from setup to daily workflow."
category: "Tech"
language: "en"
tags:
  - "Tooling"
  - "CLI"
  - "Workflow"
coverImage: "/images/blog-claude-code.jpg"
published: true
---

Working with terminal-first coding assistants on Windows has gotten noticeably smoother over the past year. With a few thoughtful adjustments to your shell environment, project context, and daily habits, Claude Code fits naturally into a clean Windows development setup.

## Preparing Your Environment

Before jumping into complex refactors, make sure your terminal ergonomics don't get in your way:

1. **Use Windows Terminal with PowerShell 7 or WSL 2** — Consistent UTF-8 encoding and clean font rendering make long diffs much easier to scan.
2. **Keep `git status` clean before starting a task** — Smaller, focused working trees give both you and the tool unambiguous boundaries when reviewing edits.
3. **Document project rules early** — A short, honest `CLAUDE.md` or `AGENTS.md` explaining your test command, package manager, and folder conventions saves repetitive prompting.

```powershell
# Quick check before a coding session
git status -sb
node -v
```

## Structuring Daily Prompts

Instead of asking for broad rewrites across an entire repository, treat each session like pairing with a thoughtful teammate:

- **Share the exact constraint first**: mention target framework versions, naming conventions, and what *not* to touch.
- **Ask for verification**: always run your typechecker, linter, or test suite right after changes land.
- **Keep sessions scoped**: one feature or bugfix per conversation keeps context sharp and predictable.

> Good tooling should reduce friction, not replace understanding. Read every diff as carefully as if you wrote it by hand.

## Wrapping Up

A calm workflow comes down to clear boundaries, small verifiable steps, and keeping your repository tidy. Start simple, refine your project instructions over time, and keep what actually helps you ship better software.
