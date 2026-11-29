# SitecoreAI Agentic Studio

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
After `/sc-audit`, your site's components are in `specs/components/_existing/`. Use any of them by name in a page file:

```yaml
- component: HeroBanner          # already exists on your site
  content:
    Title: { generate: "Headline under 70 chars about the winter camp" }   # AI writes it
    Cta:   { href: /register, text: Sign up }                             # your exact text
```

### Create a new component
Add a file to `specs/components/`:

```yaml
kind: Component
name: Testimonial
site: skatepark            # the site the component is registered on
category: Content          # the group it appears under in the page builder
contentType:
  name: Testimonial
  fields:
    - { name: Quote,      type: Multi-Line Text, required: true, maxLength: 400 }
    - { name: AuthorName, type: Single-Line Text, required: true }
    - { name: Portrait,   type: Image }
```

Then run:

```
/sc-component specs/components/testimonial.yaml
```

This does three things:
- registers the component on **the site you selected** (`site:`)
- makes it show up in the **Pages builder** component list under its `category`, ready to drag onto pages
- creates the front-end React file `head/components/Testimonial.tsx`. Copy it into your Next.js head app.

---

## Commands

| Command | What it does |
|---|---|
| `/sc-connect` | Checks the login and lists your sites |
| `/sc-audit <site>` | Learns your site (read-only) |
| `/sc-spec <idea>` | Turns an idea into a page file |
| `/sc-component <file>` | Creates a component in Sitecore |
| `/sc-page <file>` | Builds a page in Sitecore |
| `npm run validate` | Checks all YAML files |
| `npm run plan -- <page file>` | Shows what will happen, without changing anything |
| `npm run scaffold -- <component file>` | Creates the React component file |

Cursor, Copilot and Codex don't have these slash commands. Ask them in plain words, for example
*"Build specs/pages/winter-camp.yaml following AGENTS.md"*.

---

## Folder guide

```
specs/components/      your components (YAML)
specs/pages/           your pages (YAML)
.claude/agents/        AI helpers: component architect, content writer, page builder, reviewer
.claude/skills/        the /sc-* commands
AGENTS.md              rules every AI agent follows
.sitecore/state.json   IDs of what was created, so reruns update instead of duplicating
scripts/               validate, plan, scaffold
```

---

## Good to know

- The Developer MCP is in **beta**, so its tools may change.
- Nothing is published automatically. You publish from Sitecore.
- Personalization and A/B tests only work if they're enabled for your tenant.
- AI output varies from run to run, so always review before you publish.

**Docs:** [Developer MCP](https://doc.sitecore.com/sai/en/developers/sitecoreai/sitecore-developer-mcp-server.html) ·
[Marketer MCP tools](https://doc.sitecore.com/sai/en/users/sitecoreai/sitecore-marketer-mcp-server/marketer-mcp-tool-reference-and-other-information.html) ·
[Beta announcement](https://doc.sitecore.com/changelog/sitecoreai/13112026/sitecore-developer-mcp-server-released-in-beta)
