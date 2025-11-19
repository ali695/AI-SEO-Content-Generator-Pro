
import { Injectable, signal } from '@angular/core';
import { View } from '../app.component';

export interface AgentContext {
  page: string;
  data?: any;
}

@Injectable({
  providedIn: 'root',
})
export class AiAgentService {
  context = signal<AgentContext>({ page: 'dashboard' });
  viewChangeRequest = signal<{view: View, timestamp: number} | null>(null);

  setContext(page: string, data?: any) {
    this.context.set({ page, data });
  }

  requestViewChange(view: View) {
    this.viewChangeRequest.set({view, timestamp: Date.now()});
  }
}
