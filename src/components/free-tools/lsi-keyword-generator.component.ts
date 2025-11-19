import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../services/ai.service';

@Component({
  selector: 'app-lsi-keyword-generator',
  imports: [CommonModule, FormsModule],
  templateUrl: './lsi-keyword-generator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LsiKeywordGeneratorComponent {
    private aiService = inject(AiService);
    seedKeyword = signal('digital marketing');
    results = signal<string[]>([]);
    isGenerating = signal(false);

    async generate() {
        if (!this.seedKeyword().trim()) return;
        this.isGenerating.set(true);
        this.results.set([]);
        try {
            // This would call a dedicated free-tier method in a real app
            const keywords = await this.aiService.generateLsiKeywords(this.seedKeyword());
            this.results.set(keywords);
        } catch (e) {
            console.error(e);
            // Handle error state if necessary
        } finally {
            this.isGenerating.set(false);
        }
    }
}
