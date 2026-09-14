import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

/**
 * Centralized executor for git commands
 * Provides a consistent interface for executing git commands with error handling
 * Uses execFile with explicit args for cross-platform compatibility (Windows + Linux)
 */
export class GitCommandExecutor {
  constructor(private readonly workspaceRoot: string) {}

  /**
   * Execute a git command in the workspace using execFile for cross-platform safety.
   * @param command The full git command string (will be parsed into args)
   * @param options Optional env variables
   */
  async execute(
    command: string,
    options: { env?: NodeJS.ProcessEnv } = {}
  ): Promise<string> {
    try {
      const args = GitCommandExecutor.parseCommand(command);
      const bin = args.shift()!;
      const { stdout } = await execFileAsync(bin, args, {
        cwd: this.workspaceRoot,
        env: { ...process.env, ...options.env },
        windowsHide: true,
      });
      return stdout.replace(/\r\n/g, '\n').trim();
    } catch (error: any) {
      throw new Error(`Git command failed: ${command}\n${error.message}`);
    }
  }

  /**
   * Execute git with an explicit argument array (preferred for messages and user input).
   * Avoids all shell escaping issues.
   */
  async executeArgs(
    args: string[],
    options: { env?: NodeJS.ProcessEnv } = {}
  ): Promise<string> {
    try {
      const { stdout } = await execFileAsync('git', args, {
        cwd: this.workspaceRoot,
        env: { ...process.env, ...options.env },
        windowsHide: true,
      });
      return stdout.replace(/\r\n/g, '\n').trim();
    } catch (error: any) {
      throw new Error(`Git command failed: git ${args.join(' ')}\n${error.message}`);
    }
  }

  /**
   * Execute a git command that may fail gracefully
   * Returns null instead of throwing on error
   */
  async executeOrNull(
    command: string,
    options: { env?: NodeJS.ProcessEnv } = {}
  ): Promise<string | null> {
    try {
      return await this.execute(command, options);
    } catch (error) {
      return null;
    }
  }

  /**
   * Execute a git command silently (suppress errors)
   */
  async executeSilent(
    command: string,
    options: { env?: NodeJS.ProcessEnv } = {}
  ): Promise<void> {
    try {
      await this.execute(command, options);
    } catch (error) {
      // Silently ignore errors
    }
  }

  /**
   * Get the workspace root
   */
  getWorkspaceRoot(): string {
    return this.workspaceRoot;
  }

  /**
   * Parse a command string into an array of arguments, respecting quoted strings.
   */
  static parseCommand(command: string): string[] {
    const args: string[] = [];
    let current = '';
    let inDouble = false;
    let inSingle = false;
    let escape = false;

    for (const ch of command) {
      if (escape) {
        current += ch;
        escape = false;
        continue;
      }
      if (ch === '\\' && !inSingle) {
        escape = true;
        continue;
      }
      if (ch === '"' && !inSingle) {
        inDouble = !inDouble;
        continue;
      }
      if (ch === "'" && !inDouble) {
        inSingle = !inSingle;
        continue;
      }
      if ((ch === ' ' || ch === '\t') && !inDouble && !inSingle) {
        if (current.length > 0) {
          args.push(current);
          current = '';
        }
        continue;
      }
      current += ch;
    }
    if (current.length > 0) {
      args.push(current);
    }
    return args;
  }
}

