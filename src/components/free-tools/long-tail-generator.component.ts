import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../services/ai.service';

@Component({
  selector: 'app-long-tail-generator',
  imports: [CommonModule, FormsModule],
  templateUrl: './long-tail-generator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LongTailGeneratorComponent {
    private aiService = inject(AiService);
    seedKeyword = signal('content marketing');
    results = signal<string[]>([]);
    isGenerating = signal(false);

    async generate() {
        if (!this.seedKeyword().trim()) return;
        this.isGenerating.set(true);
        this.results.set([]);
        try {
            // This would call a dedicated free-tier method in a real app
            const keywords = await this.aiService.generateLongTailKeywords(this.seedKeyword());
            this.results.set(keywords);
        } catch (e) {
            console.error(e);
        } finally {
            this.isGenerating.set(false);
        }
    }
}
