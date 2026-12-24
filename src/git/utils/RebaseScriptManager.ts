import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

/**
 * Manages temporary rebase scripts
 * Handles creation, cleanup, and execution of git rebase sequence editor scripts
 * Uses Node.js scripts for cross-platform compatibility (Windows + Linux)
 */
export class RebaseScriptManager {
  private scriptPath: string | null = null;

  /**
   * Create a temporary rebase script
   * Uses a Node.js script instead of shell/sed for cross-platform support
   * @param action The rebase action (edit, reword, etc.)
   * @param commitHash The commit hash to target
   */
  createScript(action: 'edit' | 'reword', commitHash: string): string {
    const tmpDir = os.tmpdir();
    this.scriptPath = path.join(tmpDir, `git-rebase-script-${Date.now()}.js`);

    const shortHash = commitHash.substring(0, 7);
    const script = `var fs = require("fs");
var file = process.argv[2];
var content = fs.readFileSync(file, "utf8");
var updated = content.replace(new RegExp("^pick " + ${JSON.stringify(shortHash)}, "m"), ${JSON.stringify(action)} + " " + ${JSON.stringify(shortHash)});
if (updated === content) {
  console.error("Commit " + ${JSON.stringify(shortHash)} + " not found in the current branch");
  process.exit(1);
}
fs.writeFileSync(file, updated);
`;

    fs.writeFileSync(this.scriptPath, script, { mode: 0o755 });
    return `node "${this.scriptPath}"`;
  }

  /**
   * Create a temporary editor script that writes a message to the given file
   * Used as GIT_EDITOR for reword operations
   */
  createEditorScript(message: string): { command: string; scriptPath: string } {
    const tmpDir = os.tmpdir();
    const editorPath = path.join(tmpDir, `git-editor-script-${Date.now()}.js`);

    const script = `var fs = require("fs");
var file = process.argv[2];
fs.writeFileSync(file, ${JSON.stringify(message)});
`;

    fs.writeFileSync(editorPath, script, { mode: 0o755 });
    return { command: `node "${editorPath}"`, scriptPath: editorPath };
  }

  /**
   * Clean up the temporary script file
   */
  cleanup(): void {
    if (this.scriptPath && fs.existsSync(this.scriptPath)) {
      try {
        fs.unlinkSync(this.scriptPath);
      } catch (error) {
        // Ignore cleanup errors
      }
      this.scriptPath = null;
    }
  }

  /**
   * Clean up a specific script file by path
   */
  cleanupFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      // Ignore cleanup errors
    }
  }

  /**
   * Execute an operation with automatic script cleanup
   */
  async withScript<T>(
    action: 'edit' | 'reword',
    commitHash: string,
    operation: (scriptPath: string) => Promise<T>
  ): Promise<T> {
    try {
      const scriptPath = this.createScript(action, commitHash);
      return await operation(scriptPath);
    } finally {
      this.cleanup();
    }
  }
}

