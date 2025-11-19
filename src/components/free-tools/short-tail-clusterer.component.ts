import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../services/ai.service';

@Component({
  selector: 'app-short-tail-clusterer',
  imports: [CommonModule, FormsModule],
  templateUrl: './short-tail-clusterer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShortTailClustererComponent {
    private aiService = inject(AiService);
    seedKeyword = signal('electric vehicles');
    results = signal<string[]>([]);
    isGenerating = signal(false);

    async generate() {
        if (!this.seedKeyword().trim()) return;
        this.isGenerating.set(true);
        this.results.set([]);
        try {
            const keywords = await this.aiService.generateShortTailClusters(this.seedKeyword());
            this.results.set(keywords);
        } catch (e) {
            console.error(e);
        } finally {
            this.isGenerating.set(false);
        }
    }
}