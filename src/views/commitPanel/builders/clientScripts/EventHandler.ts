/**
 * Client-side event handler (generates JavaScript string)
 * Handles DOM events
 */

export class EventHandlerScript {
  public static generate(): string {
    return `
      /**
       * EventHandler - Handles DOM events
       */
      class EventHandler {
        constructor(stateManager, commitRenderer, viewManager) {
          this.state = stateManager;
          this.renderer = commitRenderer;
          this.viewManager = viewManager;
        }

        async initializeEventListeners() {
          await this.waitForWebComponents();
          this.attachSearchListener();
          this.attachRefreshListener();
          this.attachTimelineCheckListener();
          this.attachBulkButtonListener();
          this.attachSelectAllListener();
          this.attachEditActionListeners();
          this.attachBulkActionListeners();
          this.requestInitialLoad();
        }

        async waitForWebComponents() {
          try {
            const timeout = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Timeout waiting for web components')), 5000)
            );

            const componentsReady = Promise.all([
              customElements.whenDefined('vscode-text-field'),
              customElements.whenDefined('vscode-button'),
              customElements.whenDefined('vscode-checkbox'),
              customElements.whenDefined('vscode-text-area')
            ]);

            await Promise.race([componentsReady, timeout]);
          } catch (e) {
            console.warn('⚠️ Web components may not be fully loaded:', e);
          }
        }

        attachSearchListener() {
          const searchInput = document.getElementById('searchInput');
          if (searchInput) {
            searchInput.addEventListener('input', (e) => {
              const query = e.target.value;
              vscode.postMessage({ type: 'search', query });
            });
          }
        }

        attachRefreshListener() {
          const refreshBtn = document.getElementById('refreshBtn');
          if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
              vscode.postMessage({ type: 'refresh' });
            });
          }
        }

        attachTimelineCheckListener() {
          const btn = document.getElementById('timelineCheckBtn');
          if (btn) {
            btn.addEventListener('click', () => {
              const wasActive = this.state.isTimelineCheckActive();
              if (wasActive) {
                this.state.clearTimelineAnomalies();
                btn.title = 'Check timeline consistency';
              } else {
                const anomalies = this.detectTimelineAnomalies(this.state.getCommits());
                this.state.setTimelineAnomalies(anomalies);
                btn.title = anomalies.size > 0
                  ? \`\${anomalies.size} timeline anomal\${anomalies.size === 1 ? 'y' : 'ies'} found — click to clear\`
                  : 'No anomalies found — click to clear';
              }
              this.renderer.renderCommits(this.state.getCommits());
              this.updateTimelineBadge();
            });
          }
        }

        detectTimelineAnomalies(commits) {
          const anomalies = new Set();
          for (let i = 0; i < commits.length - 1; i++) {
            const newerDate = new Date(commits[i].authorDate).getTime();
            const olderDate = new Date(commits[i + 1].authorDate).getTime();
            if (newerDate < olderDate) {
              anomalies.add(commits[i].hash);
              anomalies.add(commits[i + 1].hash);
            }
          }
          return anomalies;
        }

        updateTimelineBadge() {
          const badge = document.getElementById('timelineBadge');
          const btn = document.getElementById('timelineCheckBtn');
          const icon = btn ? btn.querySelector('.codicon') : null;
          if (!badge) return;

          if (this.state.isTimelineCheckActive()) {
            const count = this.state.getTimelineAnomalyCount();
            if (count > 0) {
              badge.textContent = count;
              badge.classList.remove('hidden');
              badge.classList.add('has-anomalies');
              if (icon) { icon.className = 'codicon codicon-warning'; }
            } else {
              badge.textContent = '✓';
              badge.classList.remove('hidden', 'has-anomalies');
              badge.classList.add('all-clear');
              if (icon) { icon.className = 'codicon codicon-check'; }
              setTimeout(() => {
                badge.classList.add('hidden');
                badge.classList.remove('all-clear');
                if (icon) { icon.className = 'codicon codicon-pulse'; }
                this.state.clearTimelineAnomalies();
                this.renderer.renderCommits(this.state.getCommits());
              }, 2000);
            }
          } else {
            badge.classList.add('hidden');
            badge.classList.remove('has-anomalies', 'all-clear');
            if (icon) { icon.className = 'codicon codicon-pulse'; }
          }
        }

        attachBulkButtonListener() {
          const bulkBtn = document.getElementById('bulkBtn');
          if (bulkBtn) {
            bulkBtn.addEventListener('click', () => {
              if (this.state.getSelectedCount() > 0) {
                vscode.postMessage({ 
                  type: 'bulkEditStart', 
                  hashes: this.state.getSelectedHashes()
                });
              }
            });
          }
        }

        attachSelectAllListener() {
          const selectAllCheckbox = document.getElementById('selectAllCheckbox');
          if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
              if (this.state.isUpdating()) {
                return;
              }

              if (this.state.areAllSelected()) {
                this.state.deselectAllCommits();
              } else {
                this.state.selectAllCommits();
              }

              this.renderer.renderCommits(this.state.getCommits());
            });
          }
        }

        attachEditActionListeners() {
          const saveEditBtn = document.getElementById('saveEditBtn');
          if (saveEditBtn) {
            saveEditBtn.addEventListener('click', () => {
              const dateInput = document.getElementById('editDate');
              const dateValue = dateInput ? dateInput.value : '';
              
              const edit = {
                hash: document.getElementById('editHashFull').value,
                newMessage: document.getElementById('editMessage').value,
                newAuthorDate: dateValue,
                newCommitDate: dateValue  // Same date for both
              };
              vscode.postMessage({ type: 'saveEdit', edit });
            });
          }

          const cancelEditBtn = document.getElementById('cancelEditBtn');
          if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => {
              this.viewManager.showListView();
            });
          }
        }

        attachBulkActionListeners() {
          const applyAllBtn = document.getElementById('applyAllBtn');
          if (applyAllBtn) {
            applyAllBtn.addEventListener('click', () => {
              const edits = [];
              document.querySelectorAll('.bulk-edit-item').forEach(item => {
                const dateValue = item.querySelector('.bulk-date').value;
                edits.push({
                  hash: item.dataset.hash,
                  newMessage: item.querySelector('.bulk-message').value,
                  newAuthorDate: dateValue,
                  newCommitDate: dateValue  // Same date for both
                });
              });
              vscode.postMessage({ type: 'applyAllEdits', edits });
            });
          }

          const cancelBulkBtn = document.getElementById('cancelBulkBtn');
          if (cancelBulkBtn) {
            cancelBulkBtn.addEventListener('click', () => {
              this.viewManager.showListView();
            });
          }
        }

        requestInitialLoad() {
          console.log('Requesting initial commit load...');
          vscode.postMessage({ type: 'refresh' });
        }
      }
    `;
  }
}

