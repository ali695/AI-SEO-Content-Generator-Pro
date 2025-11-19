
import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../services/ai.service';
import { ToastMessage } from './toast.component';

@Component({
  selector: 'app-product-content-writer',
  imports: [CommonModule, FormsModule],
  templateUrl: './product-content-writer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductContentWriterComponent {
  private aiService = inject(AiService);
  @Output() toast = new EventEmitter<ToastMessage>();

  // State
  isLoading = signal(false);
  result = signal<string | null>(null);
  
  // Inputs
  productName = signal('Ergonomic Office Chair');
  features = signal('Adjustable lumbar support, breathable mesh back, 4D armrests, silent roller wheels');
  tone = signal('persuasive');

  async generate() {
    if (!this.productName().trim() || !this.features().trim()) {
      this.toast.emit({type: 'error', message: 'Please provide a product name and features.'});
      return;
    }

    this.isLoading.set(true);
    this.result.set(null);

    try {
      const generatedResult = await this.aiService.generateProductDescription({
        name: this.productName(),
        features: this.features(),
        tone: this.tone(),
      });
      this.result.set(generatedResult);
      this.toast.emit({type: 'success', message: 'Product description generated!'});
    } catch (e) {
      this.toast.emit({type: 'error', message: 'Failed to generate product description.'});
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }
}
