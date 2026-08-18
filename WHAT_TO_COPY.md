# What to Copy and What to Exclude

A guide for transferring this project to another chat or computer without wasting tokens on unnecessary files.

---

## Why This Matters

When you upload a project to an AI chat (like starting a new conversation), every file costs tokens. Some files in this project are **huge** and **auto-generated** — uploading them wastes tokens and provides no value, because they can be regenerated on any computer.

This guide tells you exactly what to include and what to leave behind.

---

## The Golden Rule

> **Include: source code and config files.**
> **Exclude: node_modules, build output, and system files.**

---

## What to INCLUDE (Upload These)

These are the files that contain your actual work and project configuration.

### Root Level Files

| File | What It Is |
|------|-----------|
| `package.json` | Root project config and workspace settings |
| `pnpm-workspace.yaml` | Tells pnpm about all sub-projects and security rules |
| `pnpm-lock.yaml` | Exact dependency versions (helps reproducibility) |
| `tsconfig.json` | Root TypeScript config |
| `tsconfig.base.json` | Base TypeScript settings |
| `.npmrc` | pnpm configuration |
| `.gitignore` | Lists which files git should ignore |
| `questionnaire.csv` | Question definitions source data |
| `questions.py` | Script for generating questionnaire questions |
| `replit.md` | Project documentation |
| `HOW_TO_RUN.md` | This guide for running the project |
| `WHAT_TO_COPY.md` | This file you are reading now |

### The Main App (artifacts/job-application-master-profile/)

This is the app you are working on. Include ALL of these:

| File/Folder | What It Is |
|-------------|-----------|
| `package.json` | App dependencies and scripts |
| `tsconfig.json` | TypeScript config for this app |
| `vite.config.ts` | Vite dev server configuration |
| `index.html` | HTML entry point |
| `components.json` | UI component config |

**And the entire `src/` folder:**

| File | What It Is |
|------|-----------|
| `src/App.tsx` | Main app — navigation, state, flow |
| `src/Landing.tsx` | Home page |
| `src/RoleSelect.tsx` | Category selection page |
| `src/ResumeImport.tsx` | NEW — Upload/Create Resume page |
| `src/resumeParser.ts` | NEW — PDF/DOCX parsing logic |
| `src/ResumeBuilder.tsx` | Resume preview and download |
| `src/masterProfile.ts` | Data mapping layer |
| `src/questionnaire.ts` | Question definitions |
| `src/resumeDocument.ts` | Resume document types |
| `src/resumeMapper.ts` | Resume export (PDF/DOCX/CSV) |
| `src/resumeOptimizer.ts` | Resume optimization engine |
| `src/main.tsx` | React entry point |
| `src/index.css` | Global CSS imports |
| `src/styles/theme.css` | Global styles and design tokens |
| `src/styles/landing.css` | Home page styles |
| `src/styles/roleSelect.css` | Category page styles |
| `src/styles/resumeImport.css` | NEW — Upload page styles |
| `src/components/error-boundary.tsx` | Error boundary component |
| `src/hooks/use-mobile.tsx` | Mobile detection hook |
| `src/hooks/use-toast.ts` | Toast notification hook |
| `src/lib/utils.ts` | Utility functions |
| `src/pages/not-found.tsx` | 404 page |

### Other Artifacts (if needed)

| Folder | What It Is | Include? |
|--------|-----------|----------|
| `artifacts/api-server/` | Backend API server | Only if working on API |
| `artifacts/homepage-draft-updated/` | Homepage draft | Only if working on homepage |
| `artifacts/mockup-sandbox/` | UI component sandbox | Only if working on components |

### Shared Libraries (if needed)

| Folder | What It Is | Include? |
|--------|-----------|----------|
| `lib/api-client-react/` | React API client | Only if working on API integration |
| `lib/api-spec/` | API specification | Only if working on API |
| `lib/api-zod/` | API validation schemas | Only if working on API |
| `lib/db/` | Database layer | Only if working on database |

### Scripts

| Folder | What It Is | Include? |
|--------|-----------|----------|
| `scripts/` | Utility scripts | Optional |
| `scripts/package.json` | Scripts config | Include if including scripts |
| `scripts/tsconfig.json` | Scripts TS config | Include if including scripts |
| `scripts/src/` | Script source code | Include if including scripts |

---

## What to EXCLUDE (Do NOT Upload These)

These files are either auto-generated, too large, or machine-specific. Uploading them wastes tokens and can cause confusion.

### Big Folders — NEVER Upload

| Folder | Why Exclude | Size |
|--------|------------|------|
| `node_modules/` | Auto-downloaded libraries. Can be regenerated with `pnpm install`. | Hundreds of MB |
| `dist/` | Build output. Can be regenerated with `pnpm build`. | Several MB |
| `.cache/` | Build and tool cache. Machine-specific. | Varies |
| `.local/` | Local environment data. Machine-specific. | Varies |

### Replit-Specific Files — NEVER Upload

| File/Folder | Why Exclude |
|-------------|------------|
| `.replit` | Replit platform config. Not needed locally. |
| `.replitignore` | Replit ignore rules. Not needed locally. |
| `.replit-artifact/` | Replit artifact metadata. Not needed locally. |
| `artifacts/*/.replit-artifact/` | Replit artifact metadata in sub-projects. |

### Build/Cache Files — NEVER Upload

| File | Why Exclude |
|------|------------|
| `*.tsbuildinfo` | TypeScript incremental build cache. Auto-generated. |
| `tsconfig.tsbuildinfo` | TypeScript build cache. Auto-generated. |
| `dist/public/` | Compiled website. Auto-generated. |
| `build/` | Build output. Auto-generated. |
| `out-tsc/` | TypeScript output. Auto-generated. |

### System/Editor Files — NEVER Upload

| File | Why Exclude |
|------|------------|
| `.DS_Store` | macOS system file. Machine-specific. |
| `Thumbs.db` | Windows system file. Machine-specific. |
| `.vscode/` (contents except settings.json) | Editor settings. Personal preference. |
| `.idea/` | JetBrains editor settings. Personal preference. |
| `*.log` | Log files. Not needed. |
| `npm-debug.log` | npm error logs. Not needed. |

### Empty Placeholder Files — Can Skip

| File | What It Is |
|------|-----------|
| `src/components/ui/.gitkeep` | Placeholder file (keeps empty folder in git) |
| `src/middlewares/.gitkeep` | Placeholder file |
| `src/lib/.gitkeep` | Placeholder file |

---

## How to Package the Project for Transfer

### Method 1: Manual Selection (Recommended for AI Chats)

Most AI chat interfaces let you upload files. Here is what to do:

1. Open the project folder in your file explorer (Finder on Mac, File Explorer on Windows)
2. Select ONLY the files listed in the "What to INCLUDE" section above
3. Drag them into the chat
4. If the chat only accepts ZIP files, see Method 2

### Method 2: Create a ZIP File (Excluding Unwanted Files)

**On Mac:**

1. Open Terminal
2. Navigate to the project folder:
   ```
   cd ~/Desktop/Project4-main
   ```
3. Run this command to create a clean ZIP (copy and paste the whole thing):
   ```bash
   zip -r project-clean.zip . \
     -x "node_modules/*" \
     -x "dist/*" \
     -x ".cache/*" \
     -x ".local/*" \
     -x ".replit" \
     -x ".replitignore" \
     -x "*/.replit-artifact/*" \
     -x "*.tsbuildinfo" \
     -x "*.log" \
     -x ".DS_Store" \
     -x "*/.DS_Store" \
     -x "build/*"
   ```
4. A file called `project-clean.zip` will appear in the project folder
5. Upload that ZIP file to your new chat

**On Windows:**

1. Open Command Prompt
2. Navigate to the project folder:
   ```
   cd %USERPROFILE%\Desktop\Project4-main
   ```
3. Run this command:
   ```
   powershell -Command "Compress-Archive -Path * -DestinationPath project-clean.zip -Force"
   ```
   (This includes everything, so first manually delete or move the `node_modules` and `dist` folders out temporarily)
4. Upload `project-clean.zip` to your new chat

### Method 3: Use the .gitignore (If Using Git)

If you use Git, the `.gitignore` file already lists most of the files to exclude. So if you push to a Git repository (like GitHub), only the right files will be included. You can then point the new chat to the repository URL.

---

## Minimal Set (If the Chat Has Strict File Limits)

If the chat only lets you upload a few files, here is the absolute minimum to understand the app:

```
artifacts/job-application-master-profile/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
└── src/
    ├── App.tsx
    ├── Landing.tsx
    ├── RoleSelect.tsx
    ├── ResumeImport.tsx          ← NEW
    ├── resumeParser.ts           ← NEW
    ├── ResumeBuilder.tsx
    ├── masterProfile.ts
    ├── questionnaire.ts
    ├── resumeDocument.ts
    ├── resumeMapper.ts
    ├── resumeOptimizer.ts
    ├── main.tsx
    ├── index.css
    └── styles/
        ├── theme.css
        ├── landing.css
        ├── roleSelect.css
        └── resumeImport.css      ← NEW
```

---

## After Transferring: What to Tell the New Chat

When you start a new chat and upload the project, paste this message:

```
I am working on a React + Vite resume builder app. The project uses
pnpm as its package manager. To run it:

1. Run `pnpm install` in the project root
2. Run `cd artifacts/job-application-master-profile && pnpm dev`
3. Open http://localhost:5173/

The main source code is in artifacts/job-application-master-profile/src/.
See HOW_TO_RUN.md for detailed setup instructions.
See WHAT_TO_COPY.md for what files to include/exclude.

Key files:
- App.tsx: Main app with navigation and state
- RoleSelect.tsx: Category selection (DO NOT modify)
- ResumeImport.tsx: NEW page for Create New / Upload Resume
- resumeParser.ts: NEW PDF/DOCX parsing and answer mapping
- questionnaire.ts: Question definitions (DO NOT modify)
- masterProfile.ts: Data mapping layer (DO NOT modify)
```

---

## Quick Checklist

Before transferring, verify:

- [ ] `node_modules/` is NOT included
- [ ] `dist/` is NOT included
- [ ] `.cache/` and `.local/` are NOT included
- [ ] `.replit` and `.replit-artifact/` are NOT included
- [ ] `*.tsbuildinfo` files are NOT included
- [ ] `.DS_Store` is NOT included
- [ ] All `src/` files ARE included
- [ ] All `package.json` files ARE included
- [ ] All config files (tsconfig, vite, etc.) ARE included
- [ ] `pnpm-workspace.yaml` IS included
- [ ] `pnpm-lock.yaml` IS included (helps install exact same versions)
- [ ] `HOW_TO_RUN.md` IS included
- [ ] `WHAT_TO_COPY.md` IS included
