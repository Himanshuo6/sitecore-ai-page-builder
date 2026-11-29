@AGENTS.md

## Claude Code specifics

- MCP servers are declared in `.mcp.json` (project scope). On first use, approve them and
  finish the browser sign-in for each one. Run `/mcp` to check the status.
- Subagents live in `.claude/agents/`:
  - `sitecore-component-architect` uses Developer MCP for content types and components
  - `sitecore-content-writer` writes brand-aware copy for `generate:` fields (read-only in Sitecore)
  - `sitecore-page-builder` uses Marketer MCP for pages, placeholders and datasources
  - `sitecore-reviewer` does read-only verification against the spec
- Skills (slash commands) live in `.claude/skills/`: `/sc-connect`, `/sc-audit`,
  `/sc-spec`, `/sc-component`, `/sc-page`.
- Marketer MCP is rate-limited to 50 requests per 10 seconds. Batch reads, and don't loop
  `get_page_html`, because its responses run to hundreds of KB.
