# DEV.BLUEPRINT 26

A browser-based developer workspace with a refined midnight-blue blueprint aesthetic, a responsive left navigation rail, three dashboard modes, and a Duolingo-inspired coding academy.

## Open

Open the GitHub Pages site or index.html. The entry page forwards to main.html.

## Workspace modes

- **Simple:** workstation profile, clock, scratchpad and quick-launch sites.
- **Medium:** the Simple workspace plus GitHub repository tracking, Actions builds, commits, issues, pull requests and releases.
- **Full Dev:** everything in Medium plus the API request lab, JSON/TypeScript/JWT/URL/diff tools, Markdown preview, regex tester, local snippet vault, HTML/CSS sandbox and WCAG contrast checker.

The active mode is saved in the browser. The sidebar switches between modes without navigating away.

## Coding academy

Choose HTML & CSS, JavaScript, Python, Swift & SwiftUI, or Luau for Roblox. Each beginner path contains six guided lessons with explanations, code examples, practical tasks and knowledge checks. Passing a quiz unlocks the next lesson and awards 25 XP. Course completion, XP and learning streaks are saved locally in the browser.

## Dashboard details

The developer dashboard includes:

- Workstation profile and local/UTC/Unix clocks
- GitHub public activity pulse and 48-cell activity heatmap
- Persistent scratchpad tasks
- Custom quick-launch links

Additional sections continue below the original cards, so the page is meant to be scrolled:

- **GitHub project tracker:** import a public GitHub repository URL or owner/repository, then see repository metadata, language, stars, forks, recent commits, open tickets and latest Actions runs.
- **Actions build monitor:** inspect queued, running, passed and failed workflows. Open a run to load its jobs and individual steps. The displayed percentage is an estimate based on job-step states; GitHub does not provide a universal workflow percentage.
- **Commit stream:** recent commit messages across imported repositories.
- **Project health:** repository totals, stars, open ticket count and recent issue links.
- **Delivery feed:** live open pull requests and published releases across imported repositories.
- **API request lab:** send HTTP requests, edit headers and bodies, inspect status/duration/response data, and copy response text or a cURL command. Requests run directly in the browser and remain subject to CORS.
- **Developer toolbox:** JSON formatter/minifier, JSON-to-TypeScript generator, local JWT decoder (signature not verified), URL inspector, and line-based text diff.
- **Full Dev workbench:** Markdown live preview, regex matching, a local snippet vault, a script-free HTML/CSS preview sandbox, and a WCAG contrast ratio checker.

## Settings

The existing settings page keeps the same blueprint appearance and includes:

- Theme and workspace profile fields
- Custom quick-launch endpoints
- Scroll reveal animation toggle
- CAD grid and corner crosshair toggles
- Compact card spacing and glass blur controls
- GitHub Actions refresh interval and automatic refresh controls
- Imported repository management
- Workspace JSON export/import and local reset

## GitHub integration notes

- Public repositories work without a token. Private repositories are intentionally not supported by this static client.
- GitHub API requests are anonymous and rate-limited. The dashboard reports the remaining quota when GitHub sends that header.
- Repository metadata, owner avatars, recent commits, open issues, open pull requests, releases and Actions runs are fetched from GitHub's public REST API.
- Automatic refresh checks workflow status only, to avoid repeatedly refetching every repository endpoint.
- Job and step details are requested when a workflow is active or opened.

## Validation

The GitHub Actions workflow runs node scripts/validate.mjs on pushes and pull requests to main. It checks HTML structure, duplicate element IDs, inline JavaScript syntax and the standalone app.js script.
