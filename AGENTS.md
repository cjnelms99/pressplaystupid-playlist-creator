
- Theme: src/index.css only imports the attached design system's index.css before @tailwind; no local token overrides. Why: the design system must own all tokens.
- Dark-mode toggle sets `.dark`/`.light` on <html>; the design system's :root is dark and `.light` is its light palette.
- AI calls run in the `explain-error` edge function via @lovable.dev/ai-gateway (types in supabase/functions/_shared/ai-gateway); the browser never calls the gateway. Why: the key stays server-side.
