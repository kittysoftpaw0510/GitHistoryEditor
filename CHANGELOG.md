# Changelog

All notable changes to the "Git Time Machine Plus" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.1] - 2026-12-24

### Fixed

- Editing the message or timestamp of the first commit in a repository
- "Edit Both" and bulk edits in the bottom panel could change the wrong commit
- Editing a commit that is no longer in the current branch now stops with an error
- Repositories without commits show an empty list instead of an error

## [1.1.0] - 2025

### Added

- **Timeline Consistency Check**: New button in the bottom panel to detect out-of-order commit timestamps
  - One-click toggle to scan and highlight anomalous commits
  - Visual indicators: red left border, warning icon, red graph dot on affected rows
  - Badge count on the button showing number of anomalies
  - Green checkmark feedback when no anomalies found
  - Fully client-side detection, no extra git commands needed
- **Bottom Panel View**: Webview panel in the bottom panel area (like Problems, Output, Terminal)
  - Rich UI with commit editing capabilities
  - Search, filter, and bulk edit commits
  - Native datetime picker matching VSCode theme
  - Live refresh on git changes
  - Can be used alongside the sidebar tree view
- **Dual View Support**: Switch between sidebar and bottom panel views
  - Button in sidebar to open bottom panel
  - Both views stay in sync automatically
- **New Commands**:
  - `git-time-machine.openPanelView`: Open the bottom panel view
  - `git-time-machine.refreshPanelView`: Refresh the bottom panel

### Changed

- Updated author to Riddle
- UI migrated from Tailwind CSS CDN to bundled VSCode Webview UI Toolkit (works fully offline)

## [0.0.1] - 2025-11-07

### Added

- Initial Release of Git Time Machine
- **Unpushed Commit Detection**: Automatically detect commits that haven't been pushed to remote
- **Single Commit Editing**: Edit individual commit messages and timestamps
- **Bulk Edit Mode**: Select and edit multiple commits at once
- **Visual Date/Time Picker**: Webview with date/time editing
- **Theme Support**: Automatic dark and light theme detection
- **Safety Features**:
  - Automatic backup branch creation
  - Remote commit verification
  - Working tree validation
  - Confirmation dialogs
- **Tree View Integration**: Dedicated panel in Source Control sidebar
- **Real-time Updates**: File watcher for automatic refresh
- **Undo Functionality**: Restore from backup branches
- **Summary View**: Preview all changes before applying
- **Progress Indicators**: Visual feedback during operations

---

**Author**: Riddle
**Contact**: example@email.com
**License**: MIT
