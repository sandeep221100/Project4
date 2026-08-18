---
kind: dependency_management
name: pnpm Workspace with Catalog, Lockfile, and Supply-Chain Protections
category: dependency_management
scope:
    - '**'
source_files:
    - package.json
    - pnpm-workspace.yaml
    - pnpm-lock.yaml
    - .npmrc
    - scripts/package.json
    - scripts/post-merge.sh
    - artifacts/api-server/package.json
    - artifacts/job-application-master-profile/package.json
    - lib/db/package.json
    - lib/api-spec/package.json
---

## System / Approach

The CareerCanvas monorepo uses **pnpm workspaces** as its single dependency management system. All packages are declared under a top-level `pnpm-workspace.yaml` that enumerates the workspace members (`artifacts/*`, `lib/*`, `lib/integrations/*`, `scripts`). A single `pnpm-lock.yaml` at the repository root is the source of truth for every resolved version across all packages; there are no per-package lockfiles.

## Key Files

- `package.json` (root): Declares the workspace root scripts (`build`, `typecheck`) and enforces pnpm via a `preinstall` script that deletes `package-lock.json`/`yarn.lock` and exits with an error if the user agent is not `pnpm/*`.
- `pnpm-workspace.yaml`: Defines workspace members, the shared `catalog`, security settings, overrides, and build controls.
- `pnpm-lock.yaml`: The canonical lockfile committed to version control.
- `.npmrc`: Disables peer auto-installation and strict peer checks globally.
- Per-package `package.json` files under `artifacts/`, `lib/`, and `scripts/` declare their own dependencies, referencing workspace packages via `workspace:*` and catalog entries via `catalog:`.
- `scripts/post-merge.sh`: Git hook that runs `pnpm install --frozen-lockfile` followed by `pnpm --filter db push`.

## Architecture and Conventions

### Centralized version pinning via `catalog`
Common libraries are pinned in the root `pnpm-workspace.yaml` `catalog` section (e.g. `react: 19.1.0`, `react-dom: 19.1.0`, `vite: ^7.3.2`, `zod: ^3.25.76`, `drizzle-orm: ^0.45.2`, `@types/react: ^19.2.0`, `@tanstack/react-query: ^5.90.21`, Tailwind ecosystem, Replit Vite plugins). Packages reference these versions using the shorthand `"catalog:"` in their `package.json` instead of repeating version strings. This guarantees a single resolved version across the entire workspace.

### Private workspace packages
Shared internal packages live under `lib/` and are consumed via `workspace:*`:
- `@workspace/api-spec` — OpenAPI spec + Orval codegen entrypoint.
- `@workspace/db` — Drizzle schema and client, published via `src/index.ts` and `src/schema/index.ts` exports.
- `@workspace/api-zod` — Zod schemas consumed by the API server.
- `@workspace/api-client-react` — React client generated from the API spec.
Consuming packages include them like any npm dependency but resolve locally without publishing.

### Version strategy
- Runtime dependencies use caret ranges (`^x.y.z`) so minor updates flow automatically through the catalog.
- Some critical packages are pinned to exact versions because downstream tooling requires it (e.g. `react: 19.1.0` and `react-dom: 19.1.0` "because expo requires it").
- Build/tooling dependencies such as `esbuild` are overridden globally in the `overrides` block to a specific version (`"esbuild": "0.27.3"`) and also pinned transitively for vulnerable sub-dependencies (e.g. `@esbuild-kit/esm-loader` replaced with `tsx`).

### Supply-chain protection
The workspace sets `minimumReleaseAge: 1440` (minutes), forcing every new package to sit on the registry for at least one day before installation. An allowlist `minimumReleaseAgeExclude` currently whitelists `@replit/*` scoped packages and `stripe-replit-sync`. The file's header comments explicitly forbid disabling this setting.

### Binary / native build optimization
- `onlyBuiltDependencies` lists only `@swc/core`, `esbuild`, `msw`, `unrs-resolver` as packages allowed to run native builds during install.
- `allowBuilds` disables builds for `core-js` and `esbuild`.
- `overrides` removes non-linux-x64 platform binaries for `esbuild`, `lightningcss`, `@tailwindcss/oxide`, `rollup`, and `@expo/ngrok-bin` to shrink the lockfile and install tree.

### Peer dependency policy
Peer dependencies are intentionally loose: both `.npmrc` (`strict-peer-dependencies=false`) and `pnpm-workspace.yaml` (`autoInstallPeers: false`) disable automatic peer resolution and strict enforcement. Each package declares its own peer requirements (e.g. Radix UI components) and relies on consumers to satisfy them.

### Enforcement hooks
- Root `preinstall` script rejects non-pnpm installers and cleans up legacy lockfiles.
- `scripts/post-merge.sh` runs `pnpm install --frozen-lockfile`, enforcing that the committed lockfile matches the working tree.
- Top-level `build` and `typecheck` scripts delegate to each workspace member via `pnpm -r`, ensuring consistent invocation across the monorepo.

## Constraints Observed

- Only pnpm may be used to install dependencies (enforced by the root `preinstall` script).
- No per-package lockfiles are maintained; the root `pnpm-lock.yaml` is authoritative.
- Shared third-party versions must go through the `catalog`; ad-hoc version duplication is avoided by using `catalog:` references.
- New packages cannot be installed until they have been published for at least 24 hours unless added to the `minimumReleaseAgeExclude` list.
- Native addon builds are restricted to the explicit `onlyBuiltDependencies` list.
- Platform-specific binaries for build tools are stripped via `overrides` to keep installs Linux x64–only.