# How to Run This Project Locally

A step-by-step guide for complete beginners. No prior technical knowledge needed.

---

## What Is This Project?

This is a **Job Application Master Profile** web app. It lets users build a resume by answering a questionnaire, and also upload an existing resume to auto-fill the questionnaire. It runs in your web browser.

The project uses:
- **React** (a tool for building websites)
- **Vite** (a tool that runs the website on your computer while you develop)
- **pnpm** (a package manager — like an app store but for code libraries)

---

## Prerequisites (One-Time Setup)

You need two free programs installed on your computer before you can run this project.

### Step 1: Install Node.js

Node.js is the engine that runs JavaScript outside of a browser.

1. Go to: https://nodejs.org/
2. Click the big button that says **"LTS"** (Long Term Support — the stable version)
3. Download and install it like any normal program (double-click, follow the prompts)
4. On Mac: just keep clicking Continue/Install
5. On Windows: just keep clicking Next

**How to check it worked:**
1. Open your **Terminal** (Mac) or **Command Prompt / PowerShell** (Windows)
   - Mac: Press `Cmd + Space`, type `Terminal`, press Enter
   - Windows: Press the Windows key, type `cmd`, press Enter
2. Type this and press Enter:
   ```
   node --version
   ```
3. You should see something like `v22.x.x` — that means it worked

### Step 2: Install pnpm

pnpm is the package manager this project uses (instead of npm or yarn).

1. In your **Terminal** or **Command Prompt**, type this and press Enter:
   ```
   npm install -g pnpm
   ```
   (The `-g` means "install globally" so you can use it anywhere)

2. Check it worked by typing:
   ```
   pnpm --version
   ```
3. You should see something like `11.x.x` — that means it worked

---

## Running the Project

### Step 3: Open Your Terminal in the Project Folder

1. Open your **Terminal** (Mac) or **Command Prompt** (Windows)

2. Navigate to the project folder. If the project is on your Desktop:
   ```
   cd ~/Desktop/Project4-main
   ```
   (Change the path to wherever you saved the project)

   **Mac shortcut:** In Finder, open the project folder, then right-click the folder name at the top of the window and select "Open in Terminal" (or drag the folder icon onto the Terminal app).

   **Windows shortcut:** In File Explorer, open the project folder, then click the address bar at the top, type `cmd`, and press Enter.

3. You should now see the project path in your terminal. Example:
   ```
   sandeep@MacBook ~/Desktop/Project4-main $
   ```

### Step 4: Install Dependencies

Dependencies are the code libraries the project needs to run. They are listed in `package.json` files but are NOT included in the project folder (to keep it small). You need to download them.

1. In the terminal (make sure you are in the project root folder `Project4-main`), type:
   ```
   pnpm install
   ```
2. Press Enter and wait. This might take **1 to 5 minutes** the first time.
3. You will see lots of text scrolling by. This is normal.
4. When it finishes, you will see something like:
   ```
   Done in 45s using pnpm v11.22.0
   ```
5. A `node_modules` folder will appear in the project. This contains all the downloaded libraries. **Do not touch this folder.**

### Step 5: Start the Development Server

The main app lives inside a subfolder called `artifacts/job-application-master-profile`.

1. In the terminal, navigate to that folder:
   ```
   cd artifacts/job-application-master-profile
   ```

2. Start the dev server by typing:
   ```
   pnpm dev
   ```

3. You will see something like:
   ```
   VITE v7.x.x  ready in 300 ms

   ➜  Local:   http://localhost:5173/
   ➜  Network: http://0.0.0.0:5173/
   ```

4. **Open your web browser** (Chrome, Safari, Firefox, etc.)
5. Go to this address: **http://localhost:5173/**
6. The app should now be running in your browser!

### Step 6: Stop the Server When Done

1. Go back to your Terminal
2. Press `Ctrl + C` (hold the Control key and press C)
3. The server will stop and the website will no longer load in the browser

---

## The Full Flow (How to Use the App)

1. **Home page** — Click "START BUILDING" or "BUILD MY RESUME"
2. **Category Selection** — Pick one of the 5 career categories (Students, Freshers, Experienced, Career Switchers, Freelance)
3. **NEW: Create New or Upload Resume** — Choose to start from scratch or upload an existing PDF/DOCX resume
4. **Questionnaire** — Answer the questions (pre-filled if you uploaded a resume)
5. **Resume Generation** — View and download your resume

---

## Quick Reference (Copy-Paste Commands)

If you already did the one-time setup (Node.js + pnpm), just run these three commands every time:

```bash
# 1. Go to the project folder
cd ~/Desktop/Project4-main

# 2. Install dependencies (only needed the first time or after updating)
pnpm install

# 3. Go to the app folder and start the server
cd artifacts/job-application-master-profile
pnpm dev
```

Then open **http://localhost:5173/** in your browser.

---

## Troubleshooting

### "command not found: pnpm"
You have not installed pnpm yet. Go back to Step 2 above and run `npm install -g pnpm`.

### "command not found: node" or "command not found: npm"
You have not installed Node.js yet. Go back to Step 1 above and install from https://nodejs.org/

### "EACCES: permission denied" (Mac/Linux)
Try adding `sudo` before the command:
```
sudo npm install -g pnpm
```
Enter your computer password when asked.

### Port 5173 is already in use
Another program is using that port. Either close it, or start the server on a different port:
```
PORT=5174 pnpm dev
```
Then open http://localhost:5174/ instead.

### "Use pnpm instead" error
This project only works with pnpm (not npm or yarn). Make sure you installed pnpm and are using `pnpm` commands, not `npm` commands.

### The page is blank or shows an error
1. Check the Terminal for error messages
2. Try stopping (`Ctrl + C`) and restarting (`pnpm dev`)
3. Try a different browser (Chrome is recommended)
4. Make sure you ran `pnpm install` in the project root first

### Changes not showing up
1. Save all your files
2. The dev server should auto-refresh. If it does not, stop it (`Ctrl + C`) and restart (`pnpm dev`)
3. Hard-refresh the browser: `Cmd + Shift + R` (Mac) or `Ctrl + Shift + R` (Windows)

---

## Project Structure (Brief Overview)

```
Project4-main/                         ← The root project folder
├── package.json                       ← Root config (lists workspace packages)
├── pnpm-workspace.yaml                ← Tells pnpm about all sub-projects
├── pnpm-lock.yaml                     ← Lock file (exact dependency versions)
├── HOW_TO_RUN.md                      ← You are reading this now
├── WHAT_TO_COPY.md                    ← Guide for transferring to another chat
│
├── artifacts/
│   └── job-application-master-profile/   ← THE MAIN APP (this is what you run)
│       ├── package.json               ← App config and dependency list
│       ├── vite.config.ts             ← Vite server configuration
│       ├── tsconfig.json              ← TypeScript configuration
│       ├── index.html                 ← The HTML entry point
│       └── src/                       ← All the source code
│           ├── App.tsx                ← Main app (navigation, state, flow)
│           ├── Landing.tsx            ← Home page
│           ├── RoleSelect.tsx         ← Category selection page (DO NOT MODIFY)
│           ├── ResumeImport.tsx       ← NEW: Upload/Create page
│           ├── resumeParser.ts        ← NEW: PDF/DOCX parsing logic
│           ├── ResumeBuilder.tsx      ← Resume preview and download
│           ├── questionnaire.ts       ← Question definitions (DO NOT MODIFY)
│           ├── masterProfile.ts       ← Data mapping layer (DO NOT MODIFY)
│           ├── resumeMapper.ts        ← Resume export logic
│           ├── resumeOptimizer.ts     ← Resume optimization engine
│           └── styles/                ← CSS files
│               ├── theme.css          ← Global styles and design tokens
│               ├── landing.css        ← Home page styles
│               ├── roleSelect.css     ← Category page styles
│               └── resumeImport.css   ← NEW: Upload page styles
│
├── lib/                               ← Shared libraries (not directly run)
├── scripts/                           ← Utility scripts
└── node_modules/                      ← Auto-downloaded libraries (DO NOT TOUCH)
```

---

## Type Checking (Optional — For Developers)

If you want to verify the code has no errors:

```bash
cd artifacts/job-application-master-profile
pnpm typecheck
```

If it says nothing, everything is good. If it prints errors, something needs fixing.

---

## Building for Production (Optional)

If you want to create a deployable version of the app:

```bash
cd artifacts/job-application-master-profile
pnpm build
```

This creates a `dist/public/` folder with the compiled website files. You can open the `index.html` in that folder to view the app, or upload it to a web hosting service.
