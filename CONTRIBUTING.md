# Contributing to STACKUP 2026 – Live Meme Quiz Platform

Thank you for your interest in contributing! This guide covers how to submit changes.

## Code Style

Prettier and ESLint are not configured in this project. Follow the patterns already present in the codebase:

- Use functional components with hooks (no class components).
- Prefer named exports for utilities and hooks; use default exports for pages and components.
- Use Tailwind CSS utility classes for all styling — no inline styles, no CSS modules.
- Keep components in `src/components/`, route-level screens in `src/pages/`, custom hooks in `src/hooks/`, and pure helpers in `src/utils/`.
- Use `camelCase` for variables and functions, `PascalCase` for components.
- Handle errors explicitly: throw in Supabase helpers, catch in hooks or components, surface via `react-hot-toast`.

## Commit Messages

This project uses [Conventional Commits](https://www.conventionalcommits.org/). Format:

```
<type>(<scope>): <short description>
```

Common types:

| Type       | When to use                              |
|------------|------------------------------------------|
| `feat`     | Adding a new feature                     |
| `fix`      | Fixing a bug                             |
| `chore`    | Config changes, dependency updates       |
| `docs`     | Documentation only                       |
| `refactor` | Code restructuring without behavior change |
| `style`    | Formatting, whitespace (no logic change) |

Examples:
```
feat(participant): add answer feedback animation
fix(timer): handle negative countdown edge case
docs(readme): add Netlify deployment steps
chore(deps): update framer-motion to 11.6.0
```

## Pull Request Process

1. **Fork** the repository.
2. **Create a feature branch** off `main`:
   ```bash
   git checkout -b feat/my-new-feature
   ```
3. **Make your changes** and confirm the build passes:
   ```bash
   npm run build
   ```
4. **Commit** using the Conventional Commits format.
5. **Open a Pull Request** against `main` with:
   - A short title following the commit message format.
   - A description explaining what changed and why.
   - Any relevant screenshots or demo links.

## Testing

There is no automated test suite. Before submitting a PR:

1. Run `npm run build` and confirm it exits with code 0 and no errors.
2. Run `npm run dev` and manually test the affected routes:
   - `/admin` for host dashboard changes.
   - `/display` for projector view changes.
   - `/play/:token` for participant view changes (use a valid `join_token` from the database).
3. Verify on mobile screen size for participant-facing changes.

## Database Changes

If your contribution requires a schema change:

1. Add a new migration file at `supabase/migrations/` with an incrementing number prefix (e.g. `002_add_column.sql`).
2. Never modify `001_initial_schema.sql` after it has been deployed.
3. Update `supabase/seed.sql` if the seed data needs adjusting.
4. Document the migration in your PR description.

## Questions

Open a GitHub Issue with the `question` label if anything is unclear.
