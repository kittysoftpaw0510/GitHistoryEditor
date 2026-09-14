# Git Time Machine Plus

<p align="center">
  <img src="media/icon.png" alt="Git Time Machine Logo" width="128" height="128">
</p>

<p align="center">
  <strong>Professional Git history management for VS Code</strong><br>
  <em>Safely edit commit messages and timestamps before pushing</em>
</p>

<p align="center">
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License">
  </a>
  <img src="https://img.shields.io/badge/version-1.1.0-brightgreen.svg" alt="Version 1.1.0">
</p>

---

## What is Git Time Machine Plus?

**Git Time Machine Plus** is a VS Code extension that provides professional-grade tools for managing your Git commit history. It allows you to **safely edit commit messages and timestamps** for unpushed commits with an intuitive, dual-view interface.

Perfect for developers who want to maintain a clean, professional commit history before pushing to remote repositories.

### Why Choose Git Time Machine Plus?

- **Safety First** - Enterprise-grade safety checks, only edits unpushed commits
- **Dual View Interface** - Sidebar tree view + bottom panel
- **Timeline Integrity Check** - Detect commits with out-of-order timestamps
- **Smart Detection** - Automatically identifies unpushed commits
- **Modern UI** - Beautiful webview with VSCode Webview UI Toolkit
- **Bulk Operations** - Edit multiple commits efficiently
- **Native Date Picker** - Integrated datetime picker matching VSCode theme
- **Automatic Backups** - Safety net with automatic backup branches
- **One-Click Undo** - Restore from backup instantly
- **Theme Aware** - Seamlessly matches VSCode dark and light themes
- **Live Updates** - Real-time synchronization across all views

---

## Features

### Automatic Unpushed Commit Detection

- Automatically detects commits that haven't been pushed to remote
- Displays them in a dedicated tree view in the Source Control panel
- Shows commit hash, author, message, and relative time
- Works with branches that have remote tracking or standalone branches

### Edit Commit Messages

- Edit commit messages with a simple input box
- Validation to prevent empty messages
- Works for HEAD and older commits

### Edit Commit Timestamps

- Visual date/time picker with calendar interface
- Separate controls for Author Date and Commit Date
- Sync button to match dates easily

### Timeline Consistency Check

Detect unrealistic timeline anomalies in your commit history with a single click.

- **One-click toggle** - Click the pulse icon button next to Refresh in the bottom panel
- **Smart detection** - Flags commits where a newer commit has an earlier date than its parent (e.g., commit at 10:30 PM followed by a later commit at 11:52 AM the day before)
- **Visual indicators** - Anomalous rows are highlighted with a red left border, warning icon, and red graph dot
- **Badge count** - Shows the number of affected commits on the button
- **All-clear feedback** - Green checkmark briefly appears when no anomalies are found
- **Toggle off** - Click again to dismiss all highlights

### Bulk Edit Multiple Commits

- Select multiple commits using checkboxes
- Edit each commit's message and timestamp
- Progress indicators during processing

### Safety Features

- **Remote Check** - Automatically verifies commits aren't on remote
- **Backup Branch** - Creates backup branch before any changes
- **Undo Command** - Restore from backup with one command
- **Working Tree Check** - Warns about uncommitted changes
- **Confirmation Dialogs** - Always confirms before making changes

### Tree View Integration

- Integrated into VS Code's Source Control panel
- Shows all unpushed commits at a glance
- Inline edit buttons for quick access
- Auto-refresh on git changes
- Tooltips with full commit details

---

## Installation

### From VSIX File

1. Download the `.vsix` file from releases
2. Open VS Code
3. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
4. Type "Extensions: Install from VSIX"
5. Select the downloaded `.vsix` file

### From Source

```bash
git clone <repository-url>
cd Git-Time-Machine-Plus
npm install
npm run compile
# Press F5 to launch Extension Development Host
```

---

## Usage

### Quick Start

1. **Open a git repository** in VS Code
2. **Open Source Control** panel (`Ctrl+Shift+G` / `Cmd+Shift+G`)
3. **Find "Git Time Machine"** section - your unpushed commits are listed
4. **Choose your workflow** below based on your needs

---

### Sidebar Tree View (Quick Access)

**Best for:** Quick edits, checking unpushed commits at a glance

1. Open the **Source Control** panel
2. Locate the **"Git Time Machine"** section
3. Click the edit icon next to any commit
4. Choose what to edit (message, timestamp, or both)
5. Make your changes and confirm

---

### Bottom Panel View (Full Experience)

**Best for:** Detailed work, bulk operations, timeline checks

1. Open Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`)
2. Type: **"Git Time Machine: Open in Panel"**
3. The panel opens at the bottom (like Problems, Output, Terminal)
4. Browse, search, and edit commits with the full interface
5. Use the **Timeline Check** button to detect date anomalies

---

### Single Commit Edit (Full Flow)

1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type: **"Git Time Machine: Edit Commit (Full Flow)"**
3. Select a commit from the list
4. Choose to edit message and/or timestamp
5. Review the summary and confirm

---

### Bulk Edit Multiple Commits

1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type: **"Git Time Machine: Bulk Edit Multiple Commits"**
3. Multi-select commits using checkboxes
4. Edit each commit's message and timestamp
5. Review changes and apply

---

### Undo Changes

If you need to revert your changes:

1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type: **"Git Time Machine: Undo Changes"**
3. Select the backup branch (auto-created during edit)
4. Confirm restoration

Backup branches are named: `<branch>-gittimemachine-<timestamp>`

---

## Commands

| Command | Description |
| --- | --- |
| `Git Time Machine: Show Unpushed Commits` | Display all unpushed commits in sidebar |
| `Git Time Machine: Open in Panel` | Open bottom panel view |
| `Git Time Machine: Refresh Panel View` | Refresh bottom panel |
| `Git Time Machine: Edit Commit` | Quick edit from tree view |
| `Git Time Machine: Edit Commit (Full Flow)` | Complete guided flow with date/time picker |
| `Git Time Machine: Bulk Edit Multiple Commits` | Edit multiple commits at once |
| `Git Time Machine: Undo Changes (Restore Backup)` | Restore from backup branch |
| `Git Time Machine: Refresh` | Reload the unpushed commits list |

---

## Requirements

- **VS Code**: 1.85.0 or higher
- **Git**: Installed and available in PATH
- **Repository**: A git repository with commits

---

## Safety & Security

### What Git Time Machine Does

- Scans unpushed commits safely
- Creates automatic backups before any changes
- Validates that commits haven't been pushed
- Warns about uncommitted changes
- Confirms before making any modifications

### What Git Time Machine Cannot Do

- Edit pushed commits (blocked by safety checks)
- Delete commits (not supported)
- Modify commit content (only metadata)
- Force push (you control that)

### How It Works

```
1. Scan    -> git log <remote>..HEAD
2. Safety  -> git branch -r --contains <commit>
3. Backup  -> git branch <branch>-gittimemachine-<timestamp>
4. Edit    -> git commit --amend (for HEAD) or rebase (for older)
5. Undo    -> git reset --hard <backup-branch>
```

---

## FAQ

**Can I edit commits that have already been pushed?**
No. Git Time Machine blocks this for safety. Editing pushed commits would rewrite shared history.

**What happens if I make a mistake?**
Every edit creates a backup branch. Use the Undo command to restore from any backup.

**Does this work with branches that don't have a remote?**
Yes. If a branch has no remote, all commits are considered "unpushed" and can be edited.

**What's the difference between Author Date and Commit Date?**
Author Date is when the commit was originally created. Commit Date is when it was last modified (e.g., via amend). Both are synced automatically.

**Does this require internet access?**
No. All UI assets are bundled and remote branch checking uses local git data.

---

## Development

```bash
npm install
npm run compile
npm run watch    # auto-compile on changes
npm run lint
npm run package  # build .vsix
```

---

## License

MIT License - see [LICENSE](LICENSE) file for details.

Copyright (c) 2025 Riddle

---

## Support

- **Email**: example@email.com

---

<p align="center">
  Made by <strong>Riddle</strong>
</p>

<p align="center">
  <sub>Time travel through your git history, safely.</sub>
</p>
