# DEV.BLUEPRINT 26

A static, iPad-friendly developer dashboard that keeps the original blue CAD blueprint background, grid, corner registration marks, and translucent glass-card styling.

## Open

Open the GitHub Pages site or index.html. The entry page forwards to main.html.

## Dashboard

The original dashboard remains at the top:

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

The GitHub Actions workflow runs node scripts/validate.mjs on pushes and pull requests to main. It checks HTML structure, duplicate element IDs and inline JavaScript syntax.
