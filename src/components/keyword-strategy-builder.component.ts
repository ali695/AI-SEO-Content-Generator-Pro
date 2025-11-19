
import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../services/ai.service';
import { ToastMessage } from './toast.component';

interface ContentIdea {
  suggestedTitle: string;
  pageType: string;
  primaryKeyword: string;
}

interface Cluster {
  clusterName: string;
  overallDifficulty: number;
  totalEstimatedVolume: number;
  contentIdeas: ContentIdea[];
}

interface Strategy {
  clusters: Cluster[];
}

@Component({
  selector: 'app-keyword-strategy-builder',
  imports: [CommonModule, FormsModule],
  templateUrl: './keyword-strategy-builder.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KeywordStrategyBuilderComponent {
  private aiService = inject(AiService);
  @Output() toast = new EventEmitter<ToastMessage>();

  seedKeyword = signal('how to start a blog');
  isLoading = signal(false);
  strategy = signal<Strategy | null>(null);
  openCluster = signal<string | null>(null);

  async generateStrategy() {
    if (!this.seedKeyword().trim()) {
      this.toast.emit({type: 'error', message: 'Please enter a seed keyword.'});
      return;
    }
    this.isLoading.set(true);
    this.strategy.set(null);

    try {
      const result = await this.aiService.generateKeywordStrategy(this.seedKeyword());
      this.strategy.set(result);
      if (result.clusters?.length > 0) {
        this.openCluster.set(result.clusters[0].clusterName);
      }
      this.toast.emit({type: 'success', message: 'Content strategy generated!'});
    } catch (e) {
      this.toast.emit({type: 'error', message: 'Failed to generate strategy.'});
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  toggleCluster(clusterName: string) {
    this.openCluster.update(current => current === clusterName ? null : clusterName);
  }
}
