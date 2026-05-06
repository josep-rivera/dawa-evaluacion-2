# Skill Registry

**Delegator use only.** Any agent that launches sub-agents reads this registry to resolve compact rules, then injects them directly into sub-agent prompts. Sub-agents do NOT read this registry or individual SKILL.md files.

See `_shared/skill-resolver.md` for the full resolution protocol.

## User Skills

| Trigger | Skill | Path |
|---------|-------|------|
| When creating a pull request, opening a PR, or preparing changes for review | branch-pr | /home/Danton/.claude/skills/branch-pr/SKILL.md |
| When creating a GitHub issue, reporting a bug, or requesting a feature | issue-creation | /home/Danton/.claude/skills/issue-creation/SKILL.md |
| When user says "judgment day", "judgment-day", "review adversarial", "dual review", "doble review", "juzgar", "que lo juzguen" | judgment-day | /home/Danton/.claude/skills/judgment-day/SKILL.md |
| When writing Go tests, using teatest, or adding test coverage | go-testing | /home/Danton/.claude/skills/go-testing/SKILL.md |
| When user asks to create a new skill, add agent instructions, or document patterns for AI | skill-creator | /home/Danton/.claude/skills/skill-creator/SKILL.md |
| When designing user flows, component states (loading/empty/error), micro-interactions, information architecture, feedback patterns, or when asked to "improve UX", "make it more usable", "better user experience" | ui-ux-design | /home/Danton/.claude/skills/ui-ux-design/SKILL.md |

## Compact Rules

Pre-digested rules per skill. Delegators copy matching blocks into sub-agent prompts as `## Project Standards (auto-resolved)`.

### branch-pr
- Every PR MUST link an approved issue (`status:approved` label) — no exceptions
- Every PR MUST have exactly one `type:*` label
- Branch names MUST match: `^(feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)\/[a-z0-9._-]+$`
- Run shellcheck on modified scripts before opening PR
- Use conventional commits (feat:, fix:, chore:, etc.)
- PR body MUST use the official template
- Automated checks must pass before merge

### issue-creation
- MUST use a template (bug report or feature request) — blank issues are disabled
- Every issue gets `status:needs-review` automatically on creation
- A maintainer MUST add `status:approved` before any PR can be opened
- Questions go to Discussions, not issues
- Search for duplicates before filing
- Fill ALL required template fields including pre-flight checkboxes

### judgment-day
- Launch exactly TWO judge sub-agents in parallel (async) — never sequential
- Each judge receives identical target but works independently (no cross-contamination)
- Orchestrator (not a sub-agent) performs verdict synthesis
- Confirmed = found by both → fix immediately; Suspect = found by one → triage; Contradiction = agents disagree → escalate
- Resolve skill registry and inject compact rules into BOTH judge prompts AND the fix agent prompt
- If no registry: warn user and proceed with generic review only
- Maximum 2 fix+re-judge iterations before escalating to human

### go-testing
- Use table-driven tests for all multi-case scenarios (`[]struct{ name, input, expected }`)
- Use `t.Run(tt.name, ...)` for subtests
- For Bubbletea TUIs: use `teatest.NewTestModel()` with `tea.WithInput()`
- Use golden files for complex output assertions (`testdata/*.golden`)
- Never use `time.Sleep` in tests — use `teatest.WaitFor()` with timeout
- Run `go test ./...` to execute all tests; `go test -cover` for coverage

### skill-creator
- Place skills under `skills/{skill-name}/SKILL.md` (project) or `~/.claude/skills/{skill-name}/SKILL.md` (user)
- SKILL.md MUST have frontmatter: `name`, `description` (with Trigger line), `license`, `metadata.version`
- Structure: When to Use → Critical Patterns → Rules (no motivation, no installation steps)
- Compact rules MUST be 5-15 lines — actionable only, no fluff
- Include `allowed-tools` in frontmatter if the skill needs specific tool access
- After creating a skill, run `skill-registry` to update the registry

### ui-ux-design
- Every component MUST implement all 4 states: loading → empty → populated → error
- Every interaction needs feedback within 100ms (button press state, form disable + spinner)
- Exactly 3 levels of visual weight per screen: primary (1 CTA), secondary (supporting), tertiary (metadata)
- Use skeleton loaders, never spinners for content loading
- Forms: inline validation on blur, preserve input on error, disable submit while pending
- Use `text-foreground / text-muted-foreground / text-muted-foreground/60` for the three text levels
- Mobile-first: design for 375px, enhance for larger breakpoints

## Project Conventions

No project-level convention files found (project is newly scaffolded — no CLAUDE.md, AGENTS.md, or .cursorrules yet).
