# specs/: your local specs (not shared)

Everything in this folder except this README is **git-ignored**, because it describes
your own SitecoreAI environment (site names, component IDs, field names).

```
specs/components/_existing/<site>/   written by /sc-audit <site>; existing components (managed: false)
specs/components/<site>/             new components you want the agents to create
specs/pages/<site>/                  page specs, written by /sc-spec or by hand
```

New here? Look at `examples/skatepark/` for the format, then run `/sc-connect` and
`/sc-audit <your-site>` to fill this folder from your own tenant.
