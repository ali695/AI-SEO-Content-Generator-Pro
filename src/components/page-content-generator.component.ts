
import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService, PageGenerationResult } from '../services/ai.service';
import { ToastMessage } from './toast.component';

@Component({
  selector: 'app-page-content-generator',
  imports: [CommonModule, FormsModule],
  templateUrl: './page-content-generator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageContentGeneratorComponent {
  private aiService = inject(AiService);
  @Output() toast = new EventEmitter<ToastMessage>();

  // State
  isLoading = signal(false);
  result = signal<PageGenerationResult | null>(null);
  
  // Inputs
  topic = signal('The importance of responsive web design');
  keywords = signal('responsive design, mobile-first, user experience');
  tone = signal('professional');

  async generate() {
    if (!this.topic().trim()) {
      this.toast.emit({type: 'error', message: 'Please enter a topic.'});
      return;
    }

    this.isLoading.set(true);
    this.result.set(null);

    try {
      const generatedResult = await this.aiService.generatePage({
        generationMode: 'blog', // Use blog mode for a well-structured article
        blogTopic: this.topic(),
        customKeywords: this.keywords(),
        contentTone: this.tone(),
        textLength: 75, // approx 900 words
      });
      this.result.set(generatedResult);
      this.toast.emit({type: 'success', message: 'Page content generated successfully!'});
    } catch (e) {
      this.toast.emit({type: 'error', message: 'Failed to generate page content.'});
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      this.toast.emit({ type: 'success', message: 'Copied to clipboard!' });
    });
  }
}
