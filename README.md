# Sitecore AI Page Builder

Create SitecoreAI **pages**, **components** and **content** by chatting with an AI agent.
The agent works through Sitecore's official MCP servers. You don't need a Marketplace app,
API keys or custom backend code.

> **Status:** setup, sign-in, site listing and the read-only site audit have been tested against a
> real SitecoreAI dev tenant. Creating components (`/sc-component`) and pages (`/sc-page`) follow
> the documented MCP tools but have **not been run end-to-end yet**. Try them on a dev site first,
> and please report what you find.

---

## Why it's useful

- **Faster pages.** Describe a page in one sentence and the agent builds it in Sitecore.
- **Unique, on-brand content.** The copy is written from your Sitecore **brand kit** (if one is linked to the site) and checked against existing pages, so it isn't generic AI text.
- **Reuses what you have.** The agent finds your existing (prebuilt) components first and only creates new ones when it has to.
- **Safe.** It works on dev sites by default, never publishes, and asks before deleting or moving anything.
- **Repeatable.** Every page and component is a small YAML file you can review, change and rerun. Reruns update instead of duplicating.
- **Private.** Your Sitecore details stay on your PC and never go into Git (see [Privacy](#keeping-your-sitecore-environment-private)).

## How it works

```
 you: "landing page for our scooter launch"
        │
        ▼
 /sc-spec ──► specs/pages/<site>/<page>.yaml   (a YAML blueprint: components + content brief)
        │
        ▼
 /sc-page ──► ① creates missing components   ── Sitecore Developer MCP (sc-developer)
              ② writes the copy, waits for OK ── brand kit via Marketer MCP
              ③ creates the page, adds components, fills content ── Sitecore Marketer MCP (sc-marketer)
              ④ screenshot + preview link + review checklist
        │
        ▼
 You review in SitecoreAI Pages and publish.
```

---

## Step 0. What you need

| Requirement | Why | Check |
|---|---|---|
| **SitecoreAI** account with access to a **dev / non-production** environment | The agent acts with your login and permissions | You can open SitecoreAI Pages |
| **Node.js 20+** | Runs the validate, plan and privacy scripts | `node --version` |
| **Git** | Cloning the repo | `git --version` (Windows: `winget install --id Git.Git -e`) |
| **An AI agent** that supports MCP: Claude Code (desktop app or CLI), VS Code + GitHub Copilot, Cursor, Codex or OpenCode | It does the work | see Step 2 |

---

## Step 1. Get the code

```powershell
git clone https://github.com/Himanshuo6/sitecore-ai-page-builder.git
cd sitecore-ai-page-builder
npm install
npm run setup-hooks     # blocks commits that contain your Sitecore details
npm run validate        # should print "✔ specs: 0 component spec(s)..."
```

---

## Step 2. Open the project in your AI agent

The MCP server settings are already in the repo, so you only open the folder.

| Agent | How to open | Config used |
|---|---|---|
| **Claude desktop app** (easiest) | Code tab → start a session → choose this folder | `.mcp.json` |
| **Claude Code CLI** | `npm install -g @anthropic-ai/claude-code`, then run `claude` in the folder. Approve the project MCP servers when asked | `.mcp.json` |
| VS Code + Copilot | Open the folder and use Copilot Chat in **Agent** mode | `.vscode/mcp.json` |
| Cursor | Open the folder | `.cursor/mcp.json` |
| OpenCode / Codex | Open the folder (Codex: copy `config/codex.config.toml` into `~/.codex/config.toml`) | `opencode.json` / `config/codex.config.toml` |

> **Windows: "claude.ps1 cannot be loaded… not digitally signed"?** Run `claude.cmd` instead, or allow
> local scripts once for your user: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

---

## Step 3. Sign in to SitecoreAI

Sign in to **both** servers:

| Server | What it does |
|---|---|
| `sc-developer`: Sitecore Developer MCP (beta) | Creates **components** and **content types** (templates) |
| `sc-marketer`: Sitecore Marketer MCP | Creates **pages**, places components, fills content, reads brand kits |

- **Claude:** type `/mcp`, select `sc-developer` and then **Authenticate**. Repeat for `sc-marketer`.
- **VS Code:** click **Start** above each server in `.vscode/mcp.json`.
- **Cursor:** Settings → MCP → **Authenticate**.
- **Codex / OpenCode:** `codex mcp login sc-developer` / `opencode mcp auth sc-developer` (repeat for `sc-marketer`).

In the browser: log in → **Allow Access** → choose your **organization** and a **non-production tenant**.

Then check it:

```
/sc-connect
```

You should see a table of your sites, with both servers marked ✅. Pick a **dev site** to work on.
Avoid any site with a real public hostname.

---

## Step 4. Let the agent learn your site (read-only)

```
/sc-audit <your-site-name>
```

Nothing changes in Sitecore. The agent reads your components, placeholders, templates and brand kit, then writes:

- `docs/site-conventions/<site>.md`: naming rules, which components are **allowed** in which placeholder, the typical page order, and where pages live
- `specs/components/_existing/<site>/*.yaml`: your existing components with their real field names, so page specs can use them

**Read the conventions file.** It tells you what the site still needs before pages look right. Typical findings:

- **No brand kit linked.** Create one in SitecoreAI (Brand kits) and link it to the site, otherwise the copy is based only on your page brief.
- **No Header / Footer content.** Create the site's shared Header and Footer datasources first (in Pages, or ask the agent), or new pages will have no header or footer.
- **Some components are listed but not allowed** in the main placeholder. Only use the ones the file marks as allowed.

---

## Step 5. Create a page with existing components

**5a. Describe the page.** The agent writes the spec. Nothing changes in Sitecore yet.

```
/sc-spec Landing page on <your-site> for our spring sale: hero, 3 feature cards, a promo and an FAQ
```

It creates `specs/pages/<site>/<page>.yaml`, checks it with `npm run validate`, and shows the plan.
You can edit the YAML yourself. Each field is either:

```yaml
- component: HeroBanner                    # an existing component (from _existing/)
  content:
    Title: { generate: "Headline under 70 chars about our spring sale" }   # the AI writes this
    Cta:   { href: /sale, text: Shop the sale }                           # your exact text
- component: Faq                           # list components get child "items"
  content: { Heading: Frequently asked questions }
  items:
    - { Question: Do you ship abroad?, Answer: { generate: "Shipping answer from the brief" } }
```

*(These field names are examples. Use the ones in your `_existing/<site>/` files.)*

**5b. Preview the plan** (optional). This lists every Sitecore call without making any:

```powershell
npm run plan -- specs/pages/<site>/<page>.yaml
```

**5c. Build it:**

```
/sc-page specs/pages/<site>/<page>.yaml
```

1. Creates any **new** components the page uses (see Step 6).
2. Writes the copy and **stops for your approval**. Edit anything you don't like.
3. Creates the page under the parent in the spec, then adds the components in order and fills their content.
4. Shows a **screenshot**, a **preview link** and a **review checklist** (missing alt text, TODOs, length limits).

**5d. Review and publish yourself.** Open the page in **SitecoreAI → Pages**, check it, then send it
through your workflow and publish. The agent never publishes.

---

## Step 6. Create a new component

Use this when no existing component fits.

**6a. Write a component spec** in `specs/components/<site>/` (or ask: *"create a component spec for a bike spec table on my-site"*):

```yaml
kind: Component
name: SpecHighlights
site: my-site              # the site where it will be available
category: SpecHighlights   # the group it appears under in the Pages component list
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

**6b. Create it in Sitecore:**

```
/sc-component specs/components/<site>/spec-highlights.yaml
```

The agent creates the content type, registers the component for that site under its category,
saves the IDs in `.sitecore/state.json`, and generates `head/components/SpecHighlights.tsx`.

**6c. Add the front-end code. Don't skip this.** Sitecore now knows the component, but your
website doesn't know how to draw it yet. Until you do this, it shows as a missing or unknown
component in Pages.

1. Copy `head/components/SpecHighlights.tsx` into your Next.js (Sitecore Content SDK) app's components folder.
2. Register it in the app's component map (for example `npm run sitecore-tools:generate-map`, or add it by hand).
3. Deploy the head app to the rendering/editing host your site uses.

Now the component appears in the **Pages** component list under its category. Drag it onto a page,
or use it by name in a page spec.

---

## Commands

| Command | What it does | Changes Sitecore? |
|---|---|---|
| `/sc-connect` | Checks the login and lists your sites | no |
| `/sc-audit <site>` | Learns your site | no |
| `/sc-spec <idea>` | Writes a page spec (YAML) | no |
| `/sc-component <file>` | Creates or updates a component | **yes** |
| `/sc-page <file>` | Creates or updates a page and its content | **yes** |
| `npm run validate` | Checks the YAML in `specs/` (`-- --dir examples/skatepark` for the examples) | no |
| `npm run plan -- <page file>` | Shows the planned Sitecore calls | no |
| `npm run scaffold -- <component file>` | Generates the React component file | no |
| `npm run check-private` | Makes sure no Sitecore details would be committed | no |
| `npm run setup-hooks` | Runs `check-private` before every commit (once per clone) | no |

VS Code, Cursor and Codex don't have the slash commands. Ask in plain words, for example
*"Follow AGENTS.md and build specs/pages/my-site/spring-sale.yaml"*.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `claude.ps1 cannot be loaded` | Use `claude.cmd`, or `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` |
| `/sc-connect` says the servers have no tools | Run `/mcp` and authenticate both servers. Restart the agent if they still don't appear |
| A site is missing from the list | You chose a different tenant at sign-in, or your role has no access. Sign in again and pick the right tenant |
| OAuth error "Resource parameter is required" | Sign out of the server and authenticate again. See the [Marketer MCP docs](https://doc.sitecore.com/sai/en/users/sitecoreai/sitecore-marketer-mcp-server.html) |
| `npm run validate`: "unknown component" | Run `/sc-audit <site>` so existing components are imported, or check the spelling. Field names must match **exactly**, including Sitecore's own typos |
| A new component shows as missing or unknown in Pages | Do Step 6c: add the React file to your head app and deploy it |
| The page has no header or footer | The site has no shared Header/Footer datasources yet (see Step 4) |
| Copy sounds generic | Link a brand kit to the site and give a more specific `brief` in the page spec |
| Too many requests | Marketer MCP allows 50 requests per 10 seconds. Wait a moment and rerun; reruns continue from `.sitecore/state.json` |

---

## Folder guide

```
specs/components/      your components (YAML)                          🔒 local only
specs/pages/           your pages (YAML)                               🔒 local only
docs/site-conventions/ what /sc-audit learned about each site          🔒 local only
.sitecore/             IDs and AI drafts from your tenant               🔒 local only
runs/, head/components run reports and generated React files            🔒 local only
examples/              sample specs for a made-up "skatepark" site      shared
.claude/agents/        AI helpers: component architect, content writer, page builder, reviewer
.claude/skills/        the /sc-* commands
AGENTS.md              rules every AI agent follows
schemas/, scripts/     spec format, validate, plan, scaffold, privacy check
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
