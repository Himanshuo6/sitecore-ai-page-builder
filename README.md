# Sitecore AI Page Builder

Create SitecoreAI **pages**, **components** and **content** by chatting with an AI agent.
The agent works through Sitecore's official MCP servers. You don't need a Marketplace app,
API keys or custom code.

---

## Why it's useful

- **Faster pages.** Describe a page in one sentence and the agent builds it in Sitecore.
- **Unique, on-brand content.** The copy is written from your Sitecore **brand kit** and checked against existing pages, so it isn't generic AI text.
- **Reuses what you have.** The agent finds your existing (prebuilt) components first and only creates new ones when it has to.
- **Safe.** It works on your dev site by default, never publishes, and asks before it deletes anything.
- **Tracked in Git.** Every page and component is a small YAML file you can review, change and rerun.

---

## 1. Connect to SitecoreAI

You need a SitecoreAI login and one of these AI tools. Sign-in happens in the browser, so you don't need API keys.

| Tool | Config (already in this repo) | How to sign in |
|---|---|---|
| **Claude Code** | `.mcp.json` | Run `/mcp`, pick `sc-developer`, then `sc-marketer`, and log in |
| VS Code + Copilot | `.vscode/mcp.json` | Click **Start** above each server and log in |
| Cursor | `.cursor/mcp.json` | Settings → MCP → **Authenticate** |
| OpenCode / Codex | `opencode.json` / `config/codex.config.toml` | `opencode mcp auth sc-developer` / `codex mcp login sc-developer` |

When the browser opens, choose your **organization** and a **non-production tenant**.

Check the connection:

```
/sc-connect
```

You should see a list of your sites.

**The two servers this repo uses:**

| Server | What it does |
|---|---|
| `sc-developer`: Sitecore Developer MCP (beta) | Creates **components** and **content types** (templates) |
| `sc-marketer`: Sitecore Marketer MCP | Creates **pages**, adds components to them, fills content, reads brand kits |

---

## 2. Get started

```powershell
npm install
npm run setup-hooks     # blocks commits that contain your Sitecore details
npm run validate
```

Then teach the agent how your site works. This step only reads, so nothing changes in Sitecore:

```
/sc-audit <your-site-name>
```

It saves your site's naming, placeholders, brand kit and **existing components** to
`docs/site-conventions/` and `specs/components/_existing/`.

---

## 3. Create a page

```
/sc-spec  Landing page for our winter camp: hero, 3 benefits, a testimonial and an FAQ
```

The agent writes a page file such as `specs/pages/winter-camp.yaml` and shows you the plan. Then build it:

```
/sc-page specs/pages/winter-camp.yaml
```

What happens:

1. Missing components are created.
2. The agent writes the copy and **waits for your OK**.
3. The page is created in Sitecore with the components in order.
4. You get a screenshot, a preview link and a review checklist.

Finally, open the page in **SitecoreAI Pages (the page builder)**, review it and publish it yourself.

---

## 4. Use prebuilt components or create new ones

### Use an existing (prebuilt) component
After `/sc-audit`, your site's components are in `specs/components/_existing/<site>/` (on your PC only). Use any of them by name in a page file. The field names below are examples; use the ones the audit found:

```yaml
- component: HeroBanner          # already exists on your site
  content:
    Title: { generate: "Headline under 70 chars about our spring sale" }   # AI writes it
    Cta:   { href: /sale, text: Shop the sale }                           # your exact text
- component: Faq                 # list components take child "items"
  content: { Heading: Frequently asked questions }
  items:
    - { Question: Do you ship abroad?, Answer: { generate: "Shipping answer from the brief" } }
```

### Create a new component
Add a file to `specs/components/<site>/`:

```yaml
kind: Component
name: SpecHighlights
site: my-site              # the site the component is registered on
category: SpecHighlights   # the group it appears under in the page builder
contentType:
  name: SpecHighlights
  fields:
    - { name: Heading,   type: Single-Line Text, required: true, maxLength: 60 }
    - { name: ModelName, type: Single-Line Text, required: true }
    - { name: Specs,     type: Multilist, required: true }
children:                  # one child item per spec tile
  listField: Specs
  fields:
    - { name: Label, type: Single-Line Text, required: true }
    - { name: Value, type: Single-Line Text, required: true }
```

Then run:

```
/sc-component specs/components/my-site/spec-highlights.yaml
```

This does three things:
- registers the component on **the site you selected** (`site:`)
- makes it show up in the **Pages builder** component list under its `category`, ready to drag onto pages
- creates the front-end React file `head/components/SpecHighlights.tsx`. Copy it into your Next.js head app.

---

## Commands

| Command | What it does |
|---|---|
| `/sc-connect` | Checks the login and lists your sites |
| `/sc-audit <site>` | Learns your site (read-only) |
| `/sc-spec <idea>` | Turns an idea into a page file |
| `/sc-component <file>` | Creates a component in Sitecore |
| `/sc-page <file>` | Builds a page in Sitecore |
| `npm run validate` | Checks all YAML files in `specs/` (add `-- --dir examples/skatepark` for the examples) |
| `npm run check-private` | Makes sure nothing about your Sitecore environment would be committed |
| `npm run setup-hooks` | Runs `check-private` automatically before every commit (run once per clone) |
| `npm run plan -- <page file>` | Shows what will happen, without changing anything |
| `npm run scaffold -- <component file>` | Creates the React component file |

Cursor, Copilot and Codex don't have these slash commands. Ask them in plain words, for example
*"Build specs/pages/my-site/spring-sale.yaml following AGENTS.md"*.

---

## Folder guide

```
specs/components/      your components (YAML)                          🔒 local only
specs/pages/           your pages (YAML)                               🔒 local only
docs/site-conventions/ what /sc-audit learned about each site          🔒 local only
.sitecore/             IDs and AI drafts from your tenant               🔒 local only
runs/, head/components run reports and generated React stubs            🔒 local only
examples/              sample specs for a made-up "skatepark" site      shared
.claude/agents/        AI helpers: component architect, content writer, page builder, reviewer
.claude/skills/        the /sc-* commands
AGENTS.md              rules every AI agent follows
scripts/               validate, plan, scaffold
```

---

## Keeping your Sitecore environment private

This repo is the **tool**. Your **Sitecore data never goes into Git**.

- Everything the agents learn or create for your tenant is git-ignored: site names, item and
  component IDs, hostnames, page content and run reports. It stays on your PC.
- Only the generic parts are shared: agents, commands, schemas, scripts and the made-up `examples/`.
- `npm run check-private` scans every file Git would commit. It fails on Sitecore hostnames, GUIDs
  or the names of your real sites. CI runs it too, and `npm run setup-hooks` runs it before every commit.
- Other developers who clone this repo get an empty `specs/`. They connect to **their own**
  SitecoreAI tenant with their own login and run `/sc-audit` themselves. Nobody can reach your
  environment from this repo, because access needs your Sitecore login and permissions.
- To share specs with your team, keep them in a **private** repo or folder, not in this public one.

---

## Good to know

- The Developer MCP is in **beta**, so its tools may change.
- Nothing is published automatically. You publish from Sitecore.
- Personalization and A/B tests only work if they're enabled for your tenant.
- AI output varies from run to run, so always review before you publish.

**Docs:** [Developer MCP](https://doc.sitecore.com/sai/en/developers/sitecoreai/sitecore-developer-mcp-server.html) ·
[Marketer MCP tools](https://doc.sitecore.com/sai/en/users/sitecoreai/sitecore-marketer-mcp-server/marketer-mcp-tool-reference-and-other-information.html) ·
[Beta announcement](https://doc.sitecore.com/changelog/sitecoreai/13112026/sitecore-developer-mcp-server-released-in-beta)
