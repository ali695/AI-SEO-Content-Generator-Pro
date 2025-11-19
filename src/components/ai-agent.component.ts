import { ChangeDetectionStrategy, Component, signal, inject, ViewChild, ElementRef, effect, afterNextRender, Injector, runInInjectionContext } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AiAgentService } from '../services/ai-agent.service';
import { AiService } from '../services/ai.service';

type AgentId = 'seo' | 'content' | 'schema' | 'image' | 'keyword';

interface Agent {
    id: AgentId;
    name: string;
}

@Component({
  selector: 'app-ai-agent',
  templateUrl: './ai-agent.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class AiAgentComponent {
  aiAgentService = inject(AiAgentService);
  aiService = inject(AiService);
  private injector = inject(Injector);

  isOpen = signal(false);
  activeAgent = signal<AgentId>('content');
  messages = this.aiService.chatHistory;
  userInput = signal('');
  isLoading = signal(false);
  
  @ViewChild('chatContainer') private chatContainer!: ElementRef<HTMLDivElement>;

  agents: Agent[] = [
      { id: 'content', name: 'Content' },
      { id: 'seo', name: 'SEO' },
      { id: 'keyword', name: 'Keyword' },
      { id: 'schema', name: 'Schema' },
      { id: 'image', name: 'Image' },
  ];

  constructor() {
    runInInjectionContext(this.injector, () => {
      effect(() => {
        if (this.messages() && this.isOpen()) {
          afterNextRender(() => {
            this.scrollToBottom();
          });
        }
      });
    });
  }

  toggleOpen() {
      this.isOpen.update(v => !v);
  }

  setActiveAgent(agentId: AgentId) {
      this.activeAgent.set(agentId);
  }

  onUserInput(event: Event) {
    this.userInput.set((event.target as HTMLInputElement).value);
  }

  sendMessage() {
    const messageText = this.userInput().trim();
    if (!messageText || this.isLoading()) {
      return;
    }

    this.userInput.set('');
    this.isLoading.set(true);

    runInInjectionContext(this.injector, async () => {
      try {
        await this.aiService.getAgentResponse(
          this.aiAgentService.context(),
          messageText,
          this.activeAgent()
        );
      } catch (e: any) {
        console.error('AI Agent error:', e);
        // The AI service has its own error handling to push a message to chat history.
      } finally {
        this.isLoading.set(false);
      }
    });
  }

  navigateToApiSettings(): void {
    this.aiAgentService.requestViewChange('connect-api');
    this.toggleOpen();
  }

  private scrollToBottom(): void {
    const container = this.chatContainer?.nativeElement;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }
}