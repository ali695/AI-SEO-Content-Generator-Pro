
import { ChangeDetectionStrategy, Component, EventEmitter, Output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastMessage } from '../toast.component';
import { AiService } from '../services/ai.service';

type WizardStep = 'input' | 'generate' | 'review';

interface GeneratedMeta {
  topic: string;
  status: 'success' | 'failed';
  title: string;
  description: string;
}

@Component({
  selector: 'app-bulk-meta-fields',
  imports: [CommonModule, FormsModule],
  templateUrl: './bulk-meta-fields.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkMetaFieldsComponent {
  @Output() toast = new EventEmitter<ToastMessage>();
  private aiService = inject(AiService);

  currentStep = signal<WizardStep>('input');
  isGenerating = signal(false);
  generationProgress = signal(0);
  
  // Inputs
  topicData = signal('Benefits of SEO\nHow to choose a CRM\nWhat is content marketing?');
  
  generatedMetas = signal<GeneratedMeta[]>([]);
  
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
        // Assumes CSV has a "topic" header
        const lines = text.split('\n').slice(1).filter(Boolean);
        this.topicData.set(lines.join('\n'));
        this.toast.emit({type: 'success', message: 'CSV data loaded!'});
      };
      reader.readAsText(file);
    }
  }

  getTopics(): string[] {
    return this.topicData().split('\n').filter(line => line.trim().length > 0);
  }

  async generate() {
    this.setStep('generate');
    this.isGenerating.set(true);
    this.generatedMetas.set([]);
    this.generationProgress.set(0);
    
    const topics = this.getTopics();
    const total = topics.length;

    for (let i = 0; i < total; i++) {
      const topic = topics[i];
      let result: GeneratedMeta;

      try {
        const meta = await this.aiService.generateMetaFields(topic);
        result = {
          topic: topic,
          status: 'success',
          title: meta.meta_title,
          description: meta.meta_description,
        };
      } catch (e) {
        result = {
          topic: topic,
          status: 'failed',
          title: 'Error',
          description: `Error: ${e instanceof Error ? e.message : String(e)}`
        };
        console.error(`Failed to generate meta for: ${topic}`, e);
      }
      
      this.generatedMetas.update(metas => [...metas, result]);
      this.generationProgress.set(((i + 1) / total) * 100);
    }

    this.isGenerating.set(false);
    this.toast.emit({type: 'success', message: `${total} meta fields generated!`});
    this.setStep('review');
  }

  exportCsv() {
    const metas = this.generatedMetas();
    if (metas.length === 0) return;

    const header = 'topic,title,description,status';
    const rows = metas.map(m => {
        const topic = `"${m.topic.replace(/"/g, '""')}"`;
        const title = `"${m.title.replace(/"/g, '""')}"`;
        const desc = `"${m.description.replace(/"/g, '""')}"`;
        return `${topic},${title},${desc},${m.status}`;
    }).join('\n');
    
    const csvContent = `${header}\n${rows}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'bulk_meta_fields.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  startOver() {
    this.currentStep.set('input');
    this.generatedMetas.set([]);
    this.generationProgress.set(0);
  }
}
