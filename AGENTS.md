<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game
- Game rules live in src/game/racer.ts (pure TS, no React) and are drawn by src/game/renderer.ts on the route canvas; keeps logic testable.
- Touch layouts size the road against dynamic viewport height and safe areas; captured steering pointers release on cancellation, and inactive windows pause the race to prevent stuck input.

## Documentation media
- Keep README screenshots and recordings as hosted asset pointers in docs/media, and use absolute asset links in README.md so repository viewers can open them without bundling binary media.

## AI coach
- AI driving tips call the AI Gateway only from src/lib/coach.server.ts via the getDrivingTips server function; keeps the key server-side.
- Custom track layouts (lanes, obstacles, traffic pattern) are data in racer.ts (CustomLayout, parseLayout) and saved in localStorage; custom runs record on the leaderboard under the "custom" track key, shared across edits of the one saved layout.
- AI track generation uses server-side Gateway structured output validated by generated-track.ts before saving and playing; prevents invalid lanes, duplicate cones, or fully blocked obstacle rows.

- Canvas rendering reads semantic paint tokens from global CSS; keep visual changes in the renderer, separate from collision and scoring rules.
