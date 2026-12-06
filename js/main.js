(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Interactive lapmode Focus-Follows-Power CPU Visualizer
     ------------------------------------------------------------------------ */
  const LAPMODE_SCENES = {
    browser: {
      badge: "BALANCED",
      pStat: "4.5 GHz // uclamp 768..1024",
      pLoad: "Focused: Firefox active tab (nice -5, epp=balance_performance)",
      wall: "HARD AFFINITY WALL",
      eStat: "epp=power // uclamp 0..384",
      eLoad: "Background: 28 idle tabs, Slack, Podman containers, background shells",
      eTag: "ECO",
    },
    terminal: {
      badge: "ACTIVE-PTY",
      pStat: "4.5 GHz // active PTY tpgid",
      pLoad: "Focused: Ghostty UI + exact foreground shell command (devpts atime)",
      wall: "HARD AFFINITY WALL",
      eStat: "epp=power // inactive panes pinned",
      eLoad: "Background: inactive tmux/split panes (btop, ping), browser tabs, libpod",
      eTag: "ECO",
    },
    build: {
      badge: "SCOPED FULL SEND",
      pStat: "4.5 GHz // all-core lease",
      pLoad: "lapmode -- cargo build --release (full P-core + L3 throughput)",
      wall: "ALL-CORE LEASE ACTIVE (AUTO-REVERTS ON EXIT)",
      eStat: "epp=performance // uncapped",
      eLoad: "Parallel rustc codegen workers saturating E-cores, reverts cleanly on exit",
      eTag: "BURST",
    },
  };

  function initLapmodeSimulator() {
    const die = document.getElementById("lapmode-die");
    if (!die) return;

    const tabs = document.querySelectorAll("[data-lapmode-scene]");
    const badgeEl = document.getElementById("lapmode-mode-badge");
    const pStatEl = document.getElementById("lapmode-p-stat");
    const pLoadEl = document.getElementById("lapmode-p-load");
    const wallEl = document.getElementById("lapmode-wall-label");
    const eStatEl = document.getElementById("lapmode-e-stat");
    const eLoadEl = document.getElementById("lapmode-e-load");
    const eTags = die.querySelectorAll(".e-tag");

    function applyScene(key) {
      const scene = LAPMODE_SCENES[key];
      if (!scene) return;

      die.setAttribute("data-scene", key);
      if (badgeEl) badgeEl.textContent = scene.badge;
      if (pStatEl) pStatEl.textContent = scene.pStat;
      if (pLoadEl) pLoadEl.textContent = scene.pLoad;
      if (wallEl) wallEl.textContent = scene.wall;
      if (eStatEl) eStatEl.textContent = scene.eStat;
      if (eLoadEl) eLoadEl.textContent = scene.eLoad;
      eTags.forEach((el) => {
        el.textContent = scene.eTag;
      });

      tabs.forEach((tab) => {
        const active = tab.getAttribute("data-lapmode-scene") === key;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        applyScene(tab.getAttribute("data-lapmode-scene"));
      });
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        applyScene(tabs[nextIdx].getAttribute("data-lapmode-scene"));
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Interactive agent-status Terminal Preview
     ------------------------------------------------------------------------ */
  const AGENT_PREVIEWS = {
    claude: {
      cmd: "$ agent-status --demo",
      mode: "External statusLine (stdin JSON -> stdout ANSI)",
      config: "~/.claude/settings.json",
      lines: [
        [
          { cls: "ansi-cyan", text: "agent-status/src" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-green", text: "\u2387 main*" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-white", text: "Unified agent status line" },
        ],
        [
          { cls: "ansi-amber", text: "Opus 5 1M" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-muted", text: "max" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-green", text: "\u2589\u2591\u2591\u2591\u2591\u2591\u2591\u2591 17%" },
          { cls: "ansi-muted", text: "168k/1M" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-muted", text: "5h 29% 2h14m \u00b7 7d 66% 3d11h" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-white", text: "$6.26" },
          { cls: "ansi-green", text: "+587" },
          { cls: "ansi-muted", text: "/" },
          { cls: "ansi-red", text: "-26" },
          { cls: "ansi-muted", text: "23m" },
        ],
      ],
    },
    agy: {
      cmd: "$ agent-status --demo agy",
      mode: "External statusLine (stdin JSON -> stdout ANSI)",
      config: "~/.gemini/antigravity-cli/settings.json",
      lines: [
        [
          { cls: "ansi-cyan", text: "~/Projects/agent-status" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-green", text: "\u2387 main" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-white", text: "Add unified status line" },
        ],
        [
          { cls: "ansi-amber", text: "Gemini 4 Argon" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-muted", text: "high" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-cyan", text: "auto sandbox 1 sub 1 bg" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-green", text: "\u2589\u2591\u2591\u2591\u2591\u2591\u2591\u2591 14%" },
          { cls: "ansi-muted", text: "88k/1M" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-muted", text: "7d 28% 3d12h" },
          { cls: "ansi-sep", text: "|" },
          { cls: "ansi-white", text: "~$0.42" },
        ],
      ],
    },
    codex: {
      cmd: "$ agent-status install codex --dry-run",
      mode: "Footer item writer ([tui].status_line mapped from lines)",
      config: "~/.codex/config.toml",
      lines: [
        [
          { cls: "ansi-muted", text: "[tui]" },
        ],
        [
          { cls: "ansi-cyan", text: "status_line" },
          { cls: "ansi-muted", text: " = [" },
          { cls: "ansi-green", text: '"current-dir"' },
          { cls: "ansi-muted", text: ", " },
          { cls: "ansi-green", text: '"git-branch"' },
          { cls: "ansi-muted", text: ", " },
          { cls: "ansi-green", text: '"model-with-reasoning"' },
          { cls: "ansi-muted", text: ", " },
          { cls: "ansi-green", text: '"context-used"' },
          { cls: "ansi-muted", text: ", " },
          { cls: "ansi-green", text: '"five-hour-limit"' },
          { cls: "ansi-muted", text: "]" },
        ],
      ],
    },
  };

  function initAgentSwitcher() {
    const outputEl = document.getElementById("agent-output");
    if (!outputEl) return;

    const tabs = document.querySelectorAll("[data-agent-tab]");
    const cmdEl = document.getElementById("agent-cmd");
    const modeEl = document.getElementById("agent-mode");
    const configEl = document.getElementById("agent-config");

    function renderPreview(key) {
      const data = AGENT_PREVIEWS[key];
      if (!data) return;

      if (cmdEl) cmdEl.textContent = data.cmd;
      if (modeEl) modeEl.textContent = data.mode;
      if (configEl) configEl.textContent = data.config;

      outputEl.textContent = "";
      data.lines.forEach((segments) => {
        const lineDiv = document.createElement("div");
        lineDiv.className = "ansi-line";
        segments.forEach((seg) => {
          const span = document.createElement("span");
          span.className = seg.cls;
          span.textContent = seg.text;
          lineDiv.appendChild(span);
        });
        outputEl.appendChild(lineDiv);
      });

      tabs.forEach((tab) => {
        const active = tab.getAttribute("data-agent-tab") === key;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        renderPreview(tab.getAttribute("data-agent-tab"));
      });
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        renderPreview(tabs[nextIdx].getAttribute("data-agent-tab"));
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Copy-to-Clipboard Buttons
     ------------------------------------------------------------------------ */
  function initCopyButtons() {
    const buttons = document.querySelectorAll("[data-copy]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy");
        if (!text) return;

        let ok = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(text);
            ok = true;
          } catch {
            ok = false;
          }
        }

        if (!ok) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            ok = document.execCommand("copy");
          } catch {
            ok = false;
          }
          document.body.removeChild(ta);
        }

        if (ok) {
          btn.textContent = "Copied";
          btn.classList.add("is-copied");
          window.setTimeout(() => {
            btn.textContent = "Copy";
            btn.classList.remove("is-copied");
          }, 1800);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Progressive GitHub Org Metadata Sync (graceful, cached, public-only)
     ------------------------------------------------------------------------ */
  const CACHE_KEY = "prklbs_gh_repos_v1";
  const CACHE_TTL_MS = 10 * 60 * 1000;
  const FEATURED = new Set(["lapmode", "fling", "agent-status"]);
  const SITE_REPOS = new Set(["perkelelabs.com", "perkelelabs.github.io", ".github"]);

  function formatRelativeDate(iso) {
    if (!iso) return "";
    const diffMs = Date.now() - Date.parse(iso);
    if (!Number.isFinite(diffMs) || diffMs < 0) return "";
    const days = Math.floor(diffMs / 86400000);
    if (days === 0) return "updated today";
    if (days === 1) return "updated 1d ago";
    if (days < 30) return `updated ${days}d ago`;
    const months = Math.floor(days / 30);
    return `updated ${months}mo ago`;
  }

  function applyReposData(repos) {
    if (!Array.isArray(repos)) return;

    const visibleRepos = repos.filter(
      (r) => r && !r.private && !r.archived && !SITE_REPOS.has(r.name)
    );

    const countEl = document.getElementById("org-repo-count");
    if (countEl && visibleRepos.length > 0) {
      countEl.textContent = String(visibleRepos.length).padStart(2, "0");
    }

    visibleRepos.forEach((repo) => {
      const metaEl = document.querySelector(`[data-repo-meta="${CSS.escape(repo.name)}"]`);
      if (metaEl) {
        const parts = [];
        if (typeof repo.stargazers_count === "number" && repo.stargazers_count > 0) {
          parts.push(`* ${repo.stargazers_count}`);
        }
        const rel = formatRelativeDate(repo.pushed_at);
        if (rel) parts.push(rel);
        metaEl.textContent = parts.join(" // ");
      }
    });

    const extras = visibleRepos.filter((r) => !FEATURED.has(r.name));
    const wrap = document.getElementById("extra-repos-wrap");
    const grid = document.getElementById("extra-repos-grid");
    if (!wrap || !grid || extras.length === 0) return;

    grid.textContent = "";
    extras.forEach((repo) => {
      if (typeof repo.html_url !== "string" || !repo.html_url.startsWith("https://github.com/")) {
        return;
      }
      const card = document.createElement("a");
      card.className = "extra-repo-card";
      card.href = repo.html_url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";

      const title = document.createElement("h4");
      title.textContent = repo.name;
      card.appendChild(title);

      const desc = document.createElement("p");
      desc.textContent = repo.description || "Open-source project by Perkele Labs.";
      card.appendChild(desc);

      const foot = document.createElement("div");
      foot.className = "extra-repo-foot";
      const lang = document.createElement("span");
      lang.textContent = repo.language || "Open Source";
      const stars = document.createElement("span");
      stars.textContent = repo.stargazers_count > 0 ? `* ${repo.stargazers_count}` : "GitHub ->";
      foot.appendChild(lang);
      foot.appendChild(stars);
      card.appendChild(foot);

      grid.appendChild(card);
    });
    wrap.hidden = false;
  }

  async function syncGitHubRepos() {
    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Date.now() - cached.ts < CACHE_TTL_MS && Array.isArray(cached.repos)) {
          applyReposData(cached.repos);
          return;
        }
      }
    } catch {
      // Ignore storage access errors
    }

    try {
      const resp = await fetch("https://api.github.com/orgs/perkelelabs/repos?type=public&sort=pushed&per_page=30", {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!resp.ok) return;
      const repos = await resp.json();
      if (!Array.isArray(repos)) return;

      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), repos }));
      } catch {
        // Ignore storage quota errors
      }
      applyReposData(repos);
    } catch {
      // Offline or rate-limited: static fallback remains intact
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLapmodeSimulator();
    initAgentSwitcher();
    initCopyButtons();
    syncGitHubRepos();
  });
})();
