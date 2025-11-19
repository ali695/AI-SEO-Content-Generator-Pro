
import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, inject, signal, effect, Injector, runInInjectionContext } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastMessage } from './toast.component';
import { AiService, BlogIdea } from '../services/ai.service';
import { TemplateService, Template } from '../services/template.service';
import { View } from '../app.component';

type BlogGenerationState = 'idle' | 'ideas' | 'outline' | 'article';
type LoadingState = 'idle' | 'loading' | 'success' | 'error';

interface FullArticle {
  title: string;
  metaTitle: string;
  metaDescription: string;
  permalink: string;
  schema: object;
  htmlContent: string;
  score: number;
}

@Component({
  selector: 'app-blogs',
  templateUrl: './blogs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
})
export class BlogsComponent {
  @Output() toast = new EventEmitter<ToastMessage>();
  @Output() viewChanged = new EventEmitter<View>();
  private aiService = inject(AiService);
  private templateService = inject(TemplateService);
  private injector = inject(Injector);

  // State Management
  currentStep = signal<BlogGenerationState>('idle');
  loadingState = signal<LoadingState>('idle');

  // Inputs
  mainTopic = signal('The Future of Renewable Energy');
  contentTone = signal('professional');
  wordCount = signal(1200);

  selectedIdea = signal<BlogIdea | null>(null);
  outline = signal<string>('');
  
  // Outputs
  blogIdeas = signal<BlogIdea[]>([]);
  fullArticle = signal<FullArticle | null>(null);

  isGenerating = computed(() => this.loadingState() === 'loading');

  constructor() {
     const savedTopic = localStorage.getItem('blogStudio_mainTopic');
     if (savedTopic) {
        this.mainTopic.set(savedTopic);
     }

     this.templateService.loadedTemplate.subscribe(template => {
      if (template && (template.type === 'blog' || template.type === 'keyword')) {
        this.applyTemplate(template);
      }
    });

    runInInjectionContext(this.injector, () => {
      effect(() => {
          localStorage.setItem('blogStudio_mainTopic', this.mainTopic());
      });
    });
  }

  applyTemplate(template: Template) {
    this.mainTopic.set(template.settings.mainTopic);
    this.toast.emit({ type: 'success', message: `Template "${template.name}" loaded!` });
  }

  async getBlogIdeas() {
    if (!this.mainTopic().trim()) {
      this.toast.emit({ type: 'warning', message: 'Please enter a main topic.' });
      return;
    }
    this.loadingState.set('loading');
    this.currentStep.set('ideas');
    try {
      const ideas = await this.aiService.generateBlogIdeas(this.mainTopic());
      this.blogIdeas.set(ideas);
      this.loadingState.set('success');
    } catch(e: any) {
      this.loadingState.set('error');
      if (e.message.includes('API_KEY_MISSING')) {
        this.toast.emit({ type: 'error', message: 'API Key missing. Please add it in settings.' });
        this.viewChanged.emit('connect-api');
      } else {
        this.toast.emit({ type: 'error', message: 'Failed to generate blog ideas.' });
      }
      console.error(e);
    }
  }

  async selectIdeaAndGetOutline(idea: BlogIdea) {
    this.selectedIdea.set(idea);
    this.loadingState.set('loading');
    this.currentStep.set('outline');
     try {
       const generatedOutline = await this.aiService.generateBlogOutline(idea);
       this.outline.set(generatedOutline);
      this.loadingState.set('success');
    } catch(e: any) {
      this.loadingState.set('error');
      if (e.message.includes('API_KEY_MISSING')) {
        this.toast.emit({ type: 'error', message: 'API Key missing. Please add it in settings.' });
        this.viewChanged.emit('connect-api');
      } else {
        this.toast.emit({ type: 'error', message: 'Failed to generate outline.' });
      }
      console.error(e);
    }
  }

  async generateFullArticle() {
    if (!this.outline().trim() || !this.selectedIdea()) return;

    this.loadingState.set('loading');
    this.currentStep.set('article');
    try {
      const idea = this.selectedIdea()!;
      
      const promptOverride = `Write a complete, human-like, and SEO-optimized blog post of at least ${this.wordCount()} words.
        The output must be a single, valid JSON object with the keys: "content_html", "meta_title", "meta_description", "slug", and "schema_json". No markdown formatting.

        - **Article Title**: "${idea.title}"
        - **Keywords to include**: ${idea.keywords}
        - **Tone**: ${this.contentTone()}
        - **Follow this Markdown Outline strictly**: 
        ---
        ${this.outline()}
        ---
      `;

      const result = await this.aiService.generatePage({ 
          generationMode: 'blog',
          contentTone: this.contentTone(),
          textLength: 100, // Corresponds to 1500 words
          blogTopic: idea.title,
          promptOverride: promptOverride
      });
      
      const parsedResult = result.parsedJson;
      const article: FullArticle = {
        title: idea.title,
        metaTitle: parsedResult.meta_title,
        metaDescription: parsedResult.meta_description,
        permalink: parsedResult.slug,
        schema: parsedResult.schema_json,
        htmlContent: parsedResult.content_html,
        score: this.calculateSeoScore(
          parsedResult.content_html, 
          parsedResult.meta_title, 
          parsedResult.meta_description
        )
      };
      this.fullArticle.set(article);
      this.loadingState.set('success');
    } catch(e: any) {
      this.loadingState.set('error');
       if (e.message.includes('API_KEY_MISSING')) {
        this.toast.emit({ type: 'error', message: 'API Key missing. Please add it in settings.' });
        this.viewChanged.emit('connect-api');
      } else {
        this.toast.emit({ type: 'error', message: 'Failed to generate the full article.' });
      }
       console.error(e);
    }
  }

  calculateSeoScore(content: string, metaTitle: string, metaDesc: string): number {
    let score = 0;
    if (metaTitle && metaTitle.length > 30 && metaTitle.length < 61) score += 25;
    if (metaDesc && metaDesc.length > 100 && metaDesc.length < 156) score += 25;
    if (content && (content.match(/<h2>/gi) || []).length >= 2) score += 25;
    if (this.selectedIdea()?.keywords.split(',')[0].trim()) {
        const primaryKeyword = this.selectedIdea()!.keywords.split(',')[0].trim().toLowerCase();
        if (content && content.toLowerCase().includes(primaryKeyword)) score += 25;
    }
    return Math.min(score, 100);
  }
  
  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      this.toast.emit({ type: 'success', message: 'Copied to clipboard!' });
    });
  }

  startOver() {
    this.currentStep.set('idle');
    this.selectedIdea.set(null);
    this.blogIdeas.set([]);
    this.fullArticle.set(null);
    this.outline.set('');
    this.mainTopic.set('The Future of Renewable Energy');
  }
}