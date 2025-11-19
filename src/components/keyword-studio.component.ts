import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, signal, computed, effect, Injector, runInInjectionContext } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastMessage } from './toast.component';
import { ApiService } from '../services/api.service';
import { AiService } from '../services/ai.service';
import { SettingsService } from '../services/settings.service';
import { View } from '../app.component';

export interface KeywordResult {
  keyword: string;
  volume: number;
  difficulty: number;
  intent: string;
  language: string;
  cluster: string;
}

type DataSource = 'ai' | 'semrush' | 'ahrefs';
type KeywordTool = 'overview' | 'magic-tool' | 'strategy' | 'tracking' | 'traffic';

@Component({
  selector: 'app-keyword-studio',
  templateUrl: './keyword-studio.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
})
export class KeywordStudioComponent {
  @Output() toast = new EventEmitter<ToastMessage>();
  @Output() viewChanged = new EventEmitter<View>();
  apiService = inject(ApiService);
  aiService = inject(AiService);
  settingsService = inject(SettingsService);
  private injector = inject(Injector);

  // Expose Math to the template
  Math = Math;

  dataSource = signal<DataSource>('ai');
  activeTool = signal<KeywordTool>('magic-tool');
  
  // State
  seedKeyword = signal('how to improve seo');
  keywords = signal<KeywordResult[]>([]);
  strategy = signal<any>(null); // To hold strategy builder results
  isGenerating = signal(false);
  
  // Mock data for unimplemented tools
  mockPositionData = signal([
    { keyword: 'how to improve seo', position: 5, change: 2, volume: 5400, url: '/blog/how-to-improve-seo' },
    { keyword: 'seo best practices', position: 12, change: -1, volume: 8100, url: '/blog/seo-best-practices' },
  ]);

  mockTrafficData = signal([
      { domain: 'backlinko.com', rank: 1, traffic: 120500, authority: 92 },
      { domain: 'ahrefs.com/blog', rank: 2, traffic: 98700, authority: 95 },
      { domain: 'moz.com/beginners-guide-to-seo', rank: 3, traffic: 76500, authority: 93 },
  ]);

  // Computed signals for average metrics
  averageVolume = computed(() => {
    const kws = this.keywords();
    if (kws.length === 0) {
      return 0;
    }
    const totalVolume = kws.reduce((acc, kw) => acc + kw.volume, 0);
    return totalVolume / kws.length;
  });

  averageDifficulty = computed(() => {
    const kws = this.keywords();
    if (kws.length === 0) {
      return 0;
    }
    const totalDifficulty = kws.reduce((acc, kw) => acc + kw.difficulty, 0);
    return totalDifficulty / kws.length;
  });

  constructor() {
    const savedKeyword = localStorage.getItem('keywordStudio_seedKeyword');
    if (savedKeyword) {
      this.seedKeyword.set(savedKeyword);
    }
    
    runInInjectionContext(this.injector, () => {
      effect(() => {
        localStorage.setItem('keywordStudio_seedKeyword', this.seedKeyword());
      });
    });
  }


  async generateKeywords() {
    const seed = this.seedKeyword();
    if (!seed || !this.settingsService.country()) {
        this.toast.emit({type: 'warning', message: 'Please select a country and enter a seed keyword.'});
        return;
    }
    this.isGenerating.set(true);
    this.keywords.set([]);
    this.strategy.set(null);
    
    try {
        if (this.activeTool() === 'magic-tool' || this.activeTool() === 'overview') {
            const results = await this.aiService.analyzeKeywords(seed);
            this.keywords.set(results);
            this.toast.emit({ type: 'success', message: `Found ${results.length} keywords!` });
        } else if (this.activeTool() === 'strategy') {
            const result = await this.aiService.generateKeywordStrategy(seed);
            this.strategy.set(result);
            this.toast.emit({ type: 'success', message: `Content strategy generated!` });
        } else {
           this.toast.emit({ type: 'info', message: 'This tool uses mock data for demonstration.' });
        }

    } catch(e: any) {
        if (e.message && e.message.includes('API_KEY_MISSING')) {
            this.toast.emit({ type: 'error', message: 'API Key missing. Please add it in settings.' });
            this.viewChanged.emit('connect-api');
        } else {
            this.toast.emit({type: 'error', message: 'An error occurred during keyword generation.'});
        }
        console.error(e);
    } finally {
        this.isGenerating.set(false);
    }
  }
  
  copyKeywords() {
    const text = this.keywords().map(k => k.keyword).join('\n');
    navigator.clipboard.writeText(text).then(() => {
        this.toast.emit({ type: 'success', message: `${this.keywords().length} keywords copied to clipboard!` });
    });
  }
  
  exportCsv() {
      const kws = this.keywords();
      if (kws.length === 0) return;

      const header = Object.keys(kws[0]).join(',');
      const rows = kws.map(row => Object.values(row).map(val => `"${String(val).replace(/"/g, '""')}"`).join(',')).join('\n');
      const csvContent = `${header}\n${rows}`;
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `keywords_${this.seedKeyword()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
  }

  sendToGenerator() {
      const keywords = this.keywords().map(k => k.keyword);
      if (keywords.length > 0) {
        this.aiService.sharedKeywords.set(keywords);
        this.toast.emit({type: 'success', message: `${keywords.length} keywords sent to Page Generator!`});
        this.viewChanged.emit('dashboard');
      } else {
        this.toast.emit({type: 'warning', message: 'No keywords to send.'});
      }
  }

  setActiveTool(tool: KeywordTool) {
    this.activeTool.set(tool);
    this.keywords.set([]);
    this.strategy.set(null);
  }
}