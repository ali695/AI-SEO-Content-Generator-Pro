
import { ChangeDetectionStrategy, Component, computed, inject, signal, Output, EventEmitter, effect, Injector, runInInjectionContext } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService, PageGenerationResult } from '../services/ai.service';
import { ApiService } from '../services/api.service';
import { TemplateService, Template } from '../services/template.service';
import { ToastMessage } from './toast.component';
import { View } from '../app.component';
import { AiAgentService } from '../services/ai-agent.service';

type GenerationState = 'idle' | 'loading' | 'success' | 'error';
type GenerationMode = 'city-service' | 'keywords' | 'product' | 'blog' | null;
type OutputFormat = 'html' | 'markdown' | 'json';
type ContentTone = 'professional' | 'casual' | 'seo-optimized' | 'friendly' | 'technical' | 'persuasive' | 'empathetic' | 'journalist';
type TargetAudience = 'local' | 'national' | 'global';
type OutputTab = 'preview' | 'raw' | 'json' | 'seo';
type WizardStep = 'selectType' | 'inputData' | 'analyzeKeywords' | 'configureAI' | 'generate';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
})
export class DashboardComponent {
  private aiService = inject(AiService);
  private apiService = inject(ApiService);
  private templateService = inject(TemplateService);
  private aiAgentService = inject(AiAgentService);
  private injector = inject(Injector);

  @Output() toast = new EventEmitter<ToastMessage>();
  @Output() viewChanged = new EventEmitter<View>();


  // Component State Signals
  generationState = signal<GenerationState>('idle');
  generationResult = signal<PageGenerationResult | null>(null);
  errorMessage = signal<string | null>(null);
  activeOutputTab = signal<OutputTab>('preview');
  currentStep = signal<WizardStep>('selectType');

  // Generation Settings
  generationMode = signal<GenerationMode>(null);
  includeMetaTags = signal(true);
  includeSchemaMarkup = signal(true);
  textLength = signal(75); // Represents a slider from 0 to 100 (default 900+ words)

  // Input Fields
  services = signal('Web Design\nSEO Services\nContent Marketing');
  cities = signal('San Francisco\nNew York\nChicago');
  customKeywords = signal('');
  products = signal('Product A: Feature 1, Feature 2\nProduct B: Feature X, Feature Y');
  blogTopic = signal('The Future of AI in Marketing');
  language = signal('English');

  // Advanced Options
  outputFormat = signal<OutputFormat>('json');
  contentTone = signal<ContentTone>('professional');
  temperature = signal(0.7);
  
  // Computed Signals
  isGenerating = computed(() => this.generationState() === 'loading');
  
  wizardSteps: { id: WizardStep, name: string }[] = [
    { id: 'selectType', name: 'Select Type' },
    { id: 'inputData', name: 'Data Input' },
    { id: 'analyzeKeywords', name: 'Keyword Analysis' },
    { id: 'configureAI', name: 'Content Generation' },
    { id: 'generate', name: 'Review & Export' }
  ];

  quickStartGuide = [
    { title: 'Explore Templates', description: 'Jumpstart your work with a pre-built template for any use case.', view: 'templates' as View, icon: '📄' },
    { title: 'Research Keywords', description: 'Analyze SERPs and find keyword opportunities in the Keyword Studio.', view: 'keyword-studio' as View, icon: '🔍' },
    { title: 'Connect Your API', description: 'Add your own API keys to use alternative models like GPT-4o.', view: 'connect-api' as View, icon: '🔑' }
  ];

  wizardProgress = computed(() => {
    const currentIndex = this.wizardSteps.findIndex(s => s.id === this.currentStep());
    return ((currentIndex + 1) / this.wizardSteps.length) * 100;
  });

  parsedResult = computed(() => {
    const result = this.generationResult();
    if (!result) return null;
    try {
      // The AI service now returns a pre-parsed object
      return result.parsedJson;
    } catch (e) {
      console.error("Failed to access pre-parsed generation result JSON", e);
      return null;
    }
  });


  constructor() {
    this.aiAgentService.setContext('dashboard');
    this.templateService.loadedTemplate.subscribe(template => {
      if (template && template.type === 'page') {
        this.applyTemplate(template);
      }
    });

    runInInjectionContext(this.injector, () => {
      effect(() => {
          const sharedKeywords = this.aiService.sharedKeywords();
          if(sharedKeywords.length > 0) {
              this.customKeywords.set(sharedKeywords.join('\n'));
              this.generationMode.set('keywords');
              this.setStep('inputData');
              this.aiService.sharedKeywords.set([]); // Clear after use
              this.toast.emit({type: 'info', message: 'Keywords imported from Keyword Studio!'});
          }
      });
    });
  }
  
  applyTemplate(template: Template) {
    this.services.set(template.settings.services);
    this.cities.set(template.settings.cities);
    this.setGenerationMode(template.settings.generationMode);
    this.contentTone.set(template.settings.contentTone);
    this.temperature.set(template.settings.temperature);
    this.toast.emit({ type: 'success', message: `Template "${template.name}" loaded!` });
    this.viewChanged.emit('dashboard');
  }

  setStep(step: WizardStep) {
    this.currentStep.set(step);
  }

  setGenerationMode(mode: GenerationMode) {
    this.generationMode.set(mode);
    this.setStep('inputData');
  }
  
  setOutputTab(tab: OutputTab) {
    this.activeOutputTab.set(tab);
  }

  validateInputs(): boolean {
    switch (this.generationMode()) {
        case 'city-service':
            if (!this.services().trim() || !this.cities().trim()) {
                this.toast.emit({ type: 'error', message: 'Please provide at least one service and one city.' });
                return false;
            }
            break;
        case 'keywords':
             if (!this.customKeywords().trim()) {
                this.toast.emit({ type: 'error', message: 'Please provide at least one keyword.' });
                return false;
            }
            break;
        // Add other cases as needed
    }
    
    return true;
  }

  async generate() {
    if (!this.validateInputs()) return;

    this.generationState.set('loading');
    this.errorMessage.set(null);
    this.generationResult.set(null);
    this.setStep('generate');

    try {
      const settings = {
        generationMode: this.generationMode(),
        includeMetaTags: this.includeMetaTags(),
        includeSchemaMarkup: this.includeSchemaMarkup(),
        textLength: this.textLength(),
        services: this.services(),
        cities: this.cities(),
        customKeywords: this.customKeywords(),
        products: this.products(),
        blogTopic: this.blogTopic(),
        outputFormat: this.outputFormat(),
        contentTone: this.contentTone(),
        temperature: this.temperature(),
        targetAudience: 'local', // Example, could be dynamic
      };

      const result = await this.aiService.generatePage(settings);
      this.generationResult.set(result);
      this.generationState.set('success');
      this.activeOutputTab.set('preview');
      this.toast.emit({ type: 'success', message: 'Content generated successfully!' });
      
    } catch (e: any) {
      const errorMessage = e.message || 'An error occurred during generation. The AI may have returned an invalid format.';
      this.errorMessage.set(errorMessage);
      this.generationState.set('error');
      this.toast.emit({ type: 'error', message: errorMessage });
      console.error(e);
    }
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      this.toast.emit({ type: 'success', message: 'Copied to clipboard!' });
    });
  }

  downloadFile(content: string, fileName: string, format: 'html' | 'docx' = 'html') {
    const mimeType = format === 'html' ? 'text/html' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(link.href);
    this.toast.emit({ type: 'info', message: `Downloading ${fileName}...` });
  }
  
  saveAsTemplate() {
    const templateName = prompt("Enter a name for this template:");
    if (templateName) {
      this.templateService.saveTemplate({
        name: templateName,
        type: 'page',
        description: `Custom ${this.generationMode()} page template`,
        settings: {
          services: this.services(),
          cities: this.cities(),
          generationMode: this.generationMode(),
          contentTone: this.contentTone(),
          temperature: this.temperature(),
        }
      });
      this.toast.emit({ type: 'success', message: `Template "${templateName}" saved!` });
    }
  }

  resetWizard() {
    this.generationMode.set(null);
    this.currentStep.set('selectType');
    this.generationState.set('idle');
    this.generationResult.set(null);
  }
}