# PixVoxa AI PPT

Bring a finished PowerPoint file, choose specific visuals to refine, and present in the browser. The original remains in your private PixVoxa project. The plugin uses [PixVoxa](https://pixvoxa.com/en/mcp) over Streamable HTTP with OAuth PKCE at `https://pixvoxa.com/mcp/decks`. No model keys are needed on your machine.

## Start

1. Validate with `agy plugin validate --strict ./ai-ppt`, install with `agy plugin install ./ai-ppt`, and connect PixVoxa.
2. Ask â€œUse my PPTX, refresh just the cover background and show the quote before generating.â€ The upload helper requires Node 22+.
3. Review the page list, model, tier and total credit ceiling. After confirmation, the project receives the images, deck.json, a manifest and a self-contained HTML file. A private viewing URL lasts 24 hours. Renew it from the project or keep the offline HTML.

## Continue editing

Download a published HTML version and keep the original file. With a local file-capable agent and Node 22+, run the following from this bundle.

```sh
node scripts/revise.mjs unpack original.html work
# Edit work/slides.html and the images referenced in it
node scripts/revise.mjs pack original.html work revised.html
```

Choose **Upload revision** under the original presentation in PixVoxa, or follow the [revision skill](skills/ppt-revision/SKILL.md) to upload via MCP. Checked revisions, version history, rollback and fresh viewing links cost zero credits. Storage counts against the project owner's quota. Old viewing links stay on the old version for the rest of their lifetime. No automatic external sharing.

PixVoxa HTML only, up to 40 slides and 160 MiB including embedded images. Keep the built-in player, HTML shell and global styles unchanged. You may edit the slide text, supported inline styles, basic table cells and local PNG, JPEG or WebP pictures. The service checks slide content and rebuilds the player. Arbitrary scripts, external resources and generic hosted web pages are unsupported.

## Boundaries

Start with a PPTX, up to 40 slides and 100 MiB. Supports native text, raster pictures and basic tables. Hidden slides are skipped. Animations, notes, master styles, custom fonts and complex charts are not reproduced. For visual fidelity, flatten unsupported pages to single pictures in a copy before upload. Text inside a picture remains rasterized. Inspect every page before presenting. This plugin exports H5, not an edited PowerPoint file.

Each fresh PPTX conversion costs 100 credits plus the images produced. Successful image jobs are billed even when another page fails. Reuse saved artwork in a new quote. Playback, downloads and inspection have no generation fee. The live server quote controls billing.

## License

[MIT](LICENSE) Â· Copyright (c) 2026 Mira AI Limited. Covers the plugin bundle. Hosted services, usage credits and user material are separate.
