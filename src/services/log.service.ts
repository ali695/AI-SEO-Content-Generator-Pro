
import { Injectable, signal, effect, inject, Injector, runInInjectionContext } from '@angular/core';
import { ApiProviderId } from './api.service';

export interface LogEntry {
  timestamp: string;
  provider: ApiProviderId;
  mode: string;
  topic: string; // e.g., "Web Design in San Francisco" or keyword
  responseTime: string;
  tokens?: string | number;
  cost?: string | number;
}

const STORAGE_KEY = 'ai-page-gen-pro-logs';

@Injectable({
  providedIn: 'root',
})
export class LogService {
  private injector = inject(Injector);
  logs = signal<LogEntry[]>([]);

  constructor() {
    this.loadFromStorage();
    runInInjectionContext(this.injector, () => {
      effect(() => {
        this.saveToStorage();
      });
    });
  }

  private loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this.logs.set(JSON.parse(stored));
    }
  }

  private saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.logs()));
  }

  addLog(entry: Omit<LogEntry, 'timestamp'>) {
    const newEntry: LogEntry = {
      ...entry,
      timestamp: new Date().toISOString(),
    };
    this.logs.update(logs => [newEntry, ...logs]);
  }

  getLog(timestamp: string): LogEntry | undefined {
    return this.logs().find(log => log.timestamp === timestamp);
  }

  deleteLog(timestamp: string) {
    this.logs.update(logs => logs.filter(log => log.timestamp !== timestamp));
  }

  clearLogs() {
    this.logs.set([]);
  }

  exportCsv() {
    const logs = this.logs();
    if (logs.length === 0) return null;

    const header = Object.keys(logs[0]).join(',');
    const rows = logs.map(log => Object.values(log).map(val => `"${String(val).replace(/"/g, '""')}"`).join(',')).join('\n');
    const csvContent = `${header}\n${rows}`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    return URL.createObjectURL(blob);
  }
}