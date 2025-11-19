import { ChangeDetectionStrategy, Component, EventEmitter, Output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastMessage } from './toast.component';
import { AiService } from '../services/ai.service';
import { SettingsService } from '../services/settings.service';

type CreationType = 'city-service' | 'service-pages' | 'product-keyword' | 'blog-cluster';
type WizardStep = 'selectType' | 'inputData' | 'configure' | 'generate' | 'review';

export interface GeneratedPage {
  title: string;
  status: 'success' | 'failed';
  url: string;
  content: string; // Store generated HTML
}

@Component({
  selector: 'app-bulk-page-builder',
  imports: [CommonModule, FormsModule],
  templateUrl: './bulk-page-builder.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkPageBuilderComponent {
  @Output() toast = new EventEmitter<ToastMessage>();
  private aiService = inject(AiService);
  private settingsService = inject(SettingsService);

  currentStep = signal<WizardStep>('selectType');
  creationType = signal<CreationType>('city-service');
  isGenerating = signal(false);
  generationProgress = signal(0);
  
  // Inputs
  cityServiceData = signal('San Francisco | Web Design\nNew York | SEO Services\nChicago | Content Marketing');
  servicePagesData = signal('Residential Solar Panel Installation\nCommercial HVAC Repair\nAI-Powered Marketing Consulting');
  productKeywordData = signal('Product A | best features\nProduct B | top reviews');
  blogClusterData = signal('The Future of AI');

  // Config
  pageLength = signal(75); // Slider value 50-100 for 900-1500 words
  contentTone = signal('professional');
  
  generatedPages = signal<GeneratedPage[]>([]);
  selectedPage = signal<GeneratedPage | null>(null);

  setCreationType(type: CreationType) {
    this.creationType.set(type);
    this.currentStep.set('inputData');
  }

  setStep(step: WizardStep) {
    this.currentStep.set(step);
  }

  getInputData(): string[] {
    let data = '';
    switch(this.creationType()) {
      case 'city-service': data = this.cityServiceData(); break;
      case 'service-pages': data = this.servicePagesData(); break;
      case 'product-keyword': data = this.productKeywordData(); break;
      case 'blog-cluster': data = this.blogClusterData(); break;
    }
    return data.split('\n').filter(line => line.trim().length > 0);
  }

  async generate() {
    this.setStep('generate');
    this.isGenerating.set(true);
    this.generatedPages.set([]);
    this.generationProgress.set(0);
    
    const data = this.getInputData();
    const totalPages = data.length;

    for (let i = 0; i < totalPages; i++) {
      const line = data[i];
      let page: GeneratedPage | null = null;
      try {
        const parts = line.split('|').map(p => p.trim());
        let service = '', city = '', title = '';

        // This logic can be expanded for each creation type
        service = parts.length > 1 ? parts[1] : parts[0];
        city = parts.length > 1 ? parts[0] : 'Global';
        title = `${service} in ${city}`;

        const result = await this.aiService.generatePage({
          services: service,
          cities: city,
          generationMode: 'city-service',
          textLength: this.pageLength(),
          contentTone: this.contentTone(),
        });

        page = {
          title: result.parsedJson.meta_title || title,
          status: 'success',
          url: `/pages/${result.parsedJson.slug}`,
          content: result.raw
        };
        
      } catch (e) {
        page = {
          title: line,
          status: 'failed',
          url: '#',
          content: `Error: ${e instanceof Error ? e.message : String(e)}`
        };
        console.error(`Failed to generate page for: ${line}`, e);
      }
      
      this.generatedPages.update(pages => [...pages, page!]);
      this.generationProgress.set(((i + 1) / totalPages) * 100);
    }

    this.isGenerating.set(false);
    this.toast.emit({type: 'success', message: `${totalPages} pages generated!`});
    this.setStep('review');
  }

  exportResults(format: string) {
    if (this.generatedPages().length === 0) {
      this.toast.emit({type: 'warning', message: 'No pages to export.'});
      return;
    }
    
    if(format === 'csv') {
      const pages = this.generatedPages();
      const header = 'title,status,url';
      const rows = pages.map(p => `"${p.title.replace(/"/g, '""')}","${p.status}","${p.url}"`).join('\n');
      const csvContent = `${header}\n${rows}`;
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bulk_generation_results.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      this.toast.emit({type: 'info', message: 'Exporting results as CSV...'});
    } else {
       this.toast.emit({type: 'info', message: `Export as ${format.toUpperCase()} is not yet implemented.`});
    }
  }

  viewPage(page: GeneratedPage) {
    this.selectedPage.set(page);
  }

  closeModal() {
    this.selectedPage.set(null);
  }

  startOver() {
      this.currentStep.set('selectType');
      this.generatedPages.set([]);
      this.generationProgress.set(0);
  }
}
