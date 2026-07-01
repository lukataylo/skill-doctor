const files = [
  {
    id: "skill",
    label: "SKILL.md",
    sourcePath: ".claude/skills/skill-doctor/SKILL.md",
    convertedPath: "skills/skill-doctor/SKILL.md",
    status: "Rewritten",
    diagnosis: "Vague trigger description, decorative prose, and too many equal choices.",
    before: `---
name: Skill Doctor
description: I can help improve skills.
context: fork
---

# Skill Doctor

This skill helps you make skills better.

## Options
- You can rewrite the description.
- You can reorganize references.
- You can add tests.
- You can make it work in Claude.

Choose whichever approach seems best.`,
    after: `---
name: skill-doctor
description: Convert, audit, rewrite, and validate Claude Code, Claude.ai, and Codex CLI SKILL.md agent skills. Use this whenever the user asks to port a skill, improve skill triggering, fix under-triggering or over-triggering, separate references from templates, add skill tests, or make a skill portable across agents.
---

# Skill Doctor

Diagnose the incoming skill first, then rewrite it into one portable SKILL.md unless the user explicitly asks for agent-specific extras.

## Recommended path

1. Read SKILL.md frontmatter and body.
2. Score the description for concrete terms, third-person wording, trigger coverage, and under-1024-character length.
3. Move reusable context into references/ and copyable scaffolds into templates/.
4. Rewrite the body as imperative workflow steps.
5. Add should-trigger and should-not-trigger test queries.
6. Validate the output and report the changed files.`,
    changes: [
      "Changed first-person description into concrete third-person trigger language.",
      "Removed Claude Code-only context: fork for portable Claude.ai/Codex behavior.",
      "Replaced option soup with one recommended conversion path.",
      "Moved testing and validation into explicit workflow steps."
    ]
  },
  {
    id: "reference",
    label: "conversion-checklist.md",
    sourcePath: ".claude/skills/skill-doctor/notes/big-playbook.md",
    convertedPath: "skills/skill-doctor/references/conversion-checklist.md",
    status: "Moved",
    diagnosis: "Useful guidance was stuffed into the body instead of progressive-disclosure references.",
    before: `# Random notes

- name and description matter
- body should be shorter
- test things
- templates maybe? references maybe?
- Claude Code has extra features`,
    after: `# Conversion Checklist

## Description
- Third-person voice.
- Concrete terms users actually type.
- Realistic phrase variants.
- Pushy enough to trigger on relevant requests.
- Under 1024 characters.

## Body
- Imperative workflow.
- One recommended path.
- Large domain details live in references/.
- Copyable scaffolds live in templates/.

## Portability
- Plain SKILL.md works across Claude Code, Claude.ai, Codex CLI, Gemini CLI, and Copilot agent mode.
- Restart the target agent session after editing a skill.`,
    changes: [
      "Promoted reusable guidance into references/.",
      "Separated metadata, body, and portability checks.",
      "Added stale-session restart warning."
    ]
  },
  {
    id: "tests",
    label: "trigger-tests.md",
    sourcePath: ".claude/skills/skill-doctor/tests.md",
    convertedPath: "skills/skill-doctor/references/trigger-tests.md",
    status: "Created",
    diagnosis: "No should-trigger or near-miss tests, so failures would be silent.",
    before: `# Tests

Try it on a skill and see if it feels right.`,
    after: `# Trigger Tests

## Should trigger
- "Port this Claude Code skill to Claude.ai."
- "This skill never fires when I ask for PR review."
- "Audit this SKILL.md for context rot."
- "Separate references and templates correctly."

## Should not trigger
- "Write a script that reads CSV and uploads to Postgres."
- "Review this application code for bugs."
- "Generate a PDF from this Markdown file."`,
    changes: [
      "Added positive trigger coverage.",
      "Added near-miss negative tests.",
      "Added fresh-session understanding check."
    ]
  }
];

let activeFile = files[0];
let activeView = "diff";
let treeMode = "after";

const byId = (id) => document.getElementById(id);

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function diff(file) {
  const before = file.before.split("\n").slice(0, 10);
  const after = file.after.split("\n").slice(0, 14);
  return [
    ...before.map((line) => `<span class="removed">- ${escapeHtml(line)}</span>`),
    ...after.map((line) => `<span class="added">+ ${escapeHtml(line)}</span>`)
  ].join("\n");
}

function renderTree() {
  byId("tree").innerHTML = files
    .map((file) => {
      const path = treeMode === "before" ? file.sourcePath : file.convertedPath;
      const name = path.split("/").at(-1);
      const depth = path.split("/").length - 1;
      return `<button type="button" class="${file.id === activeFile.id ? "active" : ""}" data-file="${file.id}" style="padding-left: ${12 + depth * 14}px"><span>${name}</span></button>`;
    })
    .join("");
}

function renderFile() {
  byId("file-title").textContent = activeFile.label;
  byId("file-status").textContent = activeFile.status;
  byId("file-diagnosis").textContent = activeFile.diagnosis;
  byId("source-path").textContent = activeFile.sourcePath;
  byId("converted-path").textContent = activeFile.convertedPath;
  byId("changes").innerHTML = activeFile.changes.map((change) => `<li>${change}</li>`).join("");

  if (activeView === "diff") {
    byId("code").innerHTML = diff(activeFile);
  } else {
    byId("code").textContent = activeView === "before" ? activeFile.before : activeFile.after;
  }
}

function render() {
  renderTree();
  renderFile();
}

document.querySelectorAll(".mode-switch button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".mode-switch button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const mode = button.dataset.mode;
    byId("mode-address").textContent = mode;
    byId("prescription").innerHTML =
      mode === "api"
        ? "<strong>BYO API quality mode</strong><p>Paste your own model key for deeper rewrites, better wording, and patient bedside manner.</p>"
        : "<strong>Normal regex mode</strong><p>Fast local scan for frontmatter, references, templates, and obvious trigger problems.</p>";
  });
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    activeView = button.dataset.view;
    renderFile();
  });
});

byId("before-tree").addEventListener("click", () => {
  treeMode = "before";
  byId("before-tree").classList.add("selected");
  byId("after-tree").classList.remove("selected");
  renderTree();
});

byId("after-tree").addEventListener("click", () => {
  treeMode = "after";
  byId("after-tree").classList.add("selected");
  byId("before-tree").classList.remove("selected");
  renderTree();
});

byId("tree").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-file]");
  if (!button) return;
  activeFile = files.find((file) => file.id === button.dataset.file) || files[0];
  render();
});

render();
