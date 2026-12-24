/**
 * Service for handling commit edit operations
 * Follows Single Responsibility Principle
 */

import * as vscode from 'vscode';
import { GitService } from '../../git/gitService';
import { GitCommit } from '../../types';
import { EditInfo } from './types';

export class CommitEditService {
  constructor(private gitService: GitService) {}

  /**
   * Apply single commit edit
   */
  public async applySingleEdit(
    edit: EditInfo,
    commits: GitCommit[]
  ): Promise<void> {
    const commit = commits.find(c => c.hash === edit.hash);
    if (!commit) {
      throw new Error('Commit not found');
    }

    const hasMessageEdit = edit.newMessage && edit.newMessage !== commit.message;
    const hasTimestampEdit = edit.newAuthorDate || edit.newCommitDate;

    // Store position to track commit after rebase
    const commitIndex = commits.findIndex(c => c.hash === edit.hash);

    // If editing both, we need to do it carefully
    if (hasMessageEdit && hasTimestampEdit && edit.newMessage) {
      await this.editBothMessageAndTimestamp(
        commit,
        edit,
        commitIndex
      );
    } else if (hasMessageEdit && edit.newMessage) {
      // Only message edit
      await this.gitService.editCommitMessage(commit.hash, edit.newMessage);
    } else if (hasTimestampEdit) {
      // Only timestamp edit
      const newDate = edit.newAuthorDate ? new Date(edit.newAuthorDate) : commit.date;
      await this.gitService.editCommitTimestamp(commit.hash, newDate);
    }
  }

  /**
   * Apply bulk edits to multiple commits
   */
  public async applyBulkEdits(
    edits: EditInfo[],
    onProgress?: (current: number, total: number) => void
  ): Promise<void> {
    // Apply edits in chronological order (oldest first)
    const sortedEdits = [...edits].reverse();

    // Each edit rewrites the hashes of later commits, but positions stay the same
    const { commits: initialCommits } = await this.gitService.getUnpushedCommits();
    const positions = sortedEdits.map(edit =>
      initialCommits.findIndex(c => c.hash === edit.hash)
    );
    if (positions.includes(-1)) {
      throw new Error('Commit not found. Refresh the list and try again.');
    }

    for (let i = 0; i < sortedEdits.length; i++) {
      const edit = sortedEdits[i];

      // Refresh commits to get current hashes after previous edits
      const result = await this.gitService.getUnpushedCommits();
      const targetCommit = result.commits[positions[i]];
      if (!targetCommit) {
        throw new Error('Commit not found after applying previous edits');
      }

      await this.applyEditToCommit(edit, targetCommit, result.commits);

      // Report progress
      if (onProgress) {
        onProgress(i + 1, sortedEdits.length);
      }
    }
  }

  /**
   * Apply edit to a specific commit
   */
  private async applyEditToCommit(
    edit: EditInfo,
    targetCommit: GitCommit,
    allCommits: GitCommit[]
  ): Promise<void> {
    // Store position to track commit after rebase
    const targetIndex = allCommits.findIndex(c => c.hash === targetCommit.hash);

    const hasMessageEdit = edit.newMessage && edit.newMessage !== targetCommit.message;
    const hasTimestampEdit = edit.newAuthorDate || edit.newCommitDate;

    // Apply both edits for this commit
    if (hasMessageEdit && hasTimestampEdit && edit.newMessage) {
      await this.editBothMessageAndTimestamp(
        targetCommit,
        edit,
        targetIndex
      );
    } else if (hasMessageEdit && edit.newMessage) {
      await this.gitService.editCommitMessage(targetCommit.hash, edit.newMessage);
    } else if (hasTimestampEdit) {
      const newDate = edit.newAuthorDate ? new Date(edit.newAuthorDate) : targetCommit.date;
      await this.gitService.editCommitTimestamp(targetCommit.hash, newDate);
    }
  }

  /**
   * Edit both message and timestamp for a single commit
   */
  private async editBothMessageAndTimestamp(
    commit: GitCommit,
    edit: EditInfo,
    commitIndex: number
  ): Promise<void> {
    // Edit timestamp first, then message
    const newDate = edit.newAuthorDate ? new Date(edit.newAuthorDate) : commit.date;
    await this.gitService.editCommitTimestamp(commit.hash, newDate);

    // The timestamp edit rewrote the hash, so find the commit by position
    // (messages are not unique)
    const result = await this.gitService.getUnpushedCommits();
    const updatedCommit = result.commits[commitIndex];

    if (updatedCommit && edit.newMessage) {
      await this.gitService.editCommitMessage(updatedCommit.hash, edit.newMessage);
    }
  }
}
