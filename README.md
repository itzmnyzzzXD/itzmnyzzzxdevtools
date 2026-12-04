# Devverse

Devverse is a static, mobile-friendly developer command center. It runs directly in the browser with no package installation, build tool, server, or third-party JavaScript dependency.

## Open it

- GitHub Pages root: open the repository's Pages URL. \`index.html\` forwards to \`main.html\`.
- Direct: open \`main.html\`.

## GitHub projects and build monitoring

1. Open **Repositories** or choose **Import repository**.
2. Paste a public GitHub repository URL or enter \`owner/repository\`.
3. Devverse loads repository metadata, recent commits and recent GitHub Actions runs.
4. Open a workflow run to inspect jobs and each job's steps.
5. Use **Refresh status** to request the latest state.

Tracked repository selections, notes, and tasks are saved in this browser's local storage.

### Data and limitations

- GitHub data is retrieved from the public GitHub REST API. No token, password, or GitHub secret is requested or stored.
- Public repositories are supported. Private repositories need authentication and are not supported by this static, anonymous client.
- GitHub Actions must be enabled and a workflow must have run before build history appears.
- The run's state and conclusion come from GitHub. The displayed step-progress percentage is an estimate calculated from completed and in-progress job steps; GitHub does not provide a universal build percentage.
- Anonymous API requests are rate-limited by GitHub. The remaining request count is shown in the sidebar when GitHub supplies the rate-limit headers.
- Repository data is refreshed when the dashboard loads, when you press refresh, and periodically (every few minutes, with the interval adjusted to the number of tracked repositories).

## Included tools

- JSON formatter and minifier
- UTF-8 Base64 encoder and decoder
- UUID generator
- Unix timestamp inspector
- Color picker with HEX and RGB output
- Focus timer, task checklist, and quick notes

## Quality checks

The GitHub Actions workflow runs \`node scripts/validate.mjs\` on pushes and pull requests to \`main\`. It checks the HTML shell, duplicate element IDs, and JavaScript syntax in inline scripts. It does not compile or deploy an application bundle because Devverse is a dependency-free static site.
