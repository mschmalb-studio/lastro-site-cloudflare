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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Sanity foundation
- Keep the sole public Sanity client and project ID in `src/lib/sanity.ts`; this prevents divergent configuration and token exposure.
- Keep user-supplied GROQ constants unchanged in `src/lib/queries.ts` and React Query hooks in `src/hooks/`; this preserves the CMS contract.
- Wrap routes with `BrandProvider` inside the existing QueryClientProvider and preserve Outlet; all future blocks share one brand state.
- Use serializable recoverable results for brand query failures, with root loader prefetch and Suspense; the diagnostic must survive CMS outages.
- Render the temporary brand diagnostic behind ClientOnly with a stable loading fallback; browser CORS failures must not cause server/client hydration mismatches.
- Keep brand defaults in `src/lib/brand.ts` aligned with `src/styles.css`; CSS provides safe initial rendering and the provider updates public tokens after hydration.
- Read CMS image URLs directly and use the CMS favicon, with the template icon only as an absent-field fallback; do not generate replacement brand assets.
