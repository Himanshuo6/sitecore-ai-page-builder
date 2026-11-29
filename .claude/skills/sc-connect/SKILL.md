---
name: sc-connect
description: Check that both Sitecore MCP servers (sc-developer, sc-marketer) are connected and signed in, and list the sites the user can reach.
---

1. Call `list_sites` on **sc-developer** and on **sc-marketer**.
2. If a server has no tools, tell the user to run `/mcp`, pick the server, and finish the
   browser sign-in (choose the org and tenant). Then stop.
3. Print one table: site name, site ID, hostname, and whether each server can see it.
4. Point out any site that looks like production (no `dev`/`test`/`qa`/`staging` in the name
   or hostname) and remind the user that specs default to non-production.
