
import { ChangeDetectionStrategy, Component, EventEmitter, Output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastMessage } from '../toast.component';
import { AiService } from '../services/ai.service';

type WizardStep = 'input' | 'configure' | 'generate' | 'review';

interface ProductData {
  name: string;
  features: string;
}

interface GeneratedProduct {
  name: string;
  status: 'success' | 'failed';
  description: string;
}

@Component({
  selector: 'app-bulk-product-pages',
  imports: [CommonModule, FormsModule],
  templateUrl: './bulk-product-pages.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkProductPagesComponent {
  @Output() toast = new EventEmitter<ToastMessage>();
  private aiService = inject(AiService);

  currentStep = signal<WizardStep>('input');
  isGenerating = signal(false);
  generationProgress = signal(0);
  
  // Inputs
  productData = signal('Ergonomic Office Chair | Adjustable lumbar, mesh back, 4D armrests\nStanding Desk | Motorized lift, memory presets, bamboo top');
  
  // Config
  contentTone = signal('persuasive');
  
  generatedProducts = signal<GeneratedProduct[]>([]);
  
  setStep(step: WizardStep) {
    this.currentStep.set(step);
  }

  handleFileInput(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        // Simple CSV parse: assumes "name,features" header and format
        const lines = text.split('\n').slice(1); // Skip header
        this.productData.set(lines.map(line => {
            const parts = line.split(',');
            if (parts.length >= 2) {
                return `${parts[0].trim()} | ${parts.slice(1).join(',').trim()}`;
            }
            return '';
        }).filter(Boolean).join('\n'));
        this.toast.emit({type: 'success', message: 'CSV data loaded!'});
      };
      reader.readAsText(file);
    }
  }

  getParsedData(): ProductData[] {
    return this.productData()
      .split('\n')
      .filter(line => line.trim().length > 0)
      .map(line => {
        const parts = line.split('|').map(p => p.trim());
        return { name: parts[0] || '', features: parts[1] || '' };
      });
  }

  async generate() {
    this.setStep('generate');
    this.isGenerating.set(true);
    this.generatedProducts.set([]);
    this.generationProgress.set(0);
    
    const data = this.getParsedData();
    const totalProducts = data.length;

    for (let i = 0; i < totalProducts; i++) {
      const product = data[i];
      let result: GeneratedProduct;

      try {
        const description = await this.aiService.generateProductDescription({
          name: product.name,
          features: product.features,
          tone: this.contentTone(),
        });

        result = {
          name: product.name,
          status: 'success',
          description: description
        };
        
      } catch (e) {
        result = {
          name: product.name,
          status: 'failed',
          description: `Error: ${e instanceof Error ? e.message : String(e)}`
        };
        console.error(`Failed to generate for: ${product.name}`, e);
      }
      
      this.generatedProducts.update(products => [...products, result]);
      this.generationProgress.set(((i + 1) / totalProducts) * 100);
    }

    this.isGenerating.set(false);
    this.toast.emit({type: 'success', message: `${totalProducts} product descriptions generated!`});
    this.setStep('review');
  }

  exportCsv() {
    const products = this.generatedProducts();
    if (products.length === 0) return;

    const header = 'name,description,status';
    const rows = products.map(p => {
        const name = `"${p.name.replace(/"/g, '""')}"`;
        const desc = `"${p.description.replace(/"/g, '""')}"`;
        return `${name},${desc},${p.status}`;
    }).join('\n');
    
    const csvContent = `${header}\n${rows}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'bulk_product_descriptions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  startOver() {
    this.currentStep.set('input');
    this.generatedProducts.set([]);
    this.generationProgress.set(0);
  }
}
