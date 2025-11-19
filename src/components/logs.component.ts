
import { ChangeDetectionStrategy, Component, inject, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LogService, LogEntry } from '../services/log.service';
import { ToastMessage } from './toast.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-logs',
  templateUrl: './logs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
})
export class LogsComponent {
  logService = inject(LogService);
  @Output() toast = new EventEmitter<ToastMessage>();

  // Search and Pagination State
  searchTerm = signal('');
  currentPage = signal(1);
  itemsPerPage = 10;

  filteredLogs = computed(() => {
    const term = this.searchTerm().toLowerCase();
    return this.logService.logs().filter(log => 
      log.topic.toLowerCase().includes(term) ||
      log.provider.toLowerCase().includes(term) ||
      log.mode.toLowerCase().includes(term)
    );
  });

  paginatedLogs = computed(() => {
    const startIndex = (this.currentPage() - 1) * this.itemsPerPage;
    return this.filteredLogs().slice(startIndex, startIndex + this.itemsPerPage);
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredLogs().length / this.itemsPerPage);
  });

  clearHistory() {
    if (confirm('Are you sure you want to clear the entire generation history? This action cannot be undone.')) {
      this.logService.clearLogs();
      this.toast.emit({ type: 'info', message: 'Log history cleared.' });
    }
  }

  deleteLog(timestamp: string) {
    this.logService.deleteLog(timestamp);
    this.toast.emit({ type: 'info', message: 'Log entry deleted.' });
  }

  reopenProject(log: LogEntry) {
    // In a real app, this would re-populate the dashboard with the settings from the log.
    this.toast.emit({ type: 'info', message: 'Reopen project functionality is not yet implemented.' });
  }

  exportToCsv() {
    const url = this.logService.exportCsv();
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'generation_logs.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      this.toast.emit({ type: 'success', message: 'Logs exported to CSV.' });
    } else {
      this.toast.emit({ type: 'warning', message: 'No logs to export.' });
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  onSearchChange() {
    this.currentPage.set(1);
  }
}