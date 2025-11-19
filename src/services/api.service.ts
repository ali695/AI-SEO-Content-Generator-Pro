
import { Injectable, signal, effect, inject, Injector, runInInjectionContext } from '@angular/core';
import { GoogleGenAI } from '@google/genai';

export type ApiProviderId = 'gemini' | 'deepseek' | 'openai' | 'claude' | 'mistral' | 'semrush' | 'ahrefs' | 'freepik' | 'unsplash' | 'nanobanana';

export interface ApiProvider {
  id: ApiProviderId;
  name: string;
  models: string[];
}

export interface ApiConfig {
  key: string;
  model: string;
}

const STORAGE_KEY = 'ai-page-gen-pro-apis';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private injector = inject(Injector);

  providers: ApiProvider[] = [
    { id: 'gemini', name: 'Google Gemini', models: ['gemini-2.5-flash'] },
    { id: 'openai', name: 'OpenAI', models: ['GPT-5', 'GPT-4o', 'GPT-4-Turbo', 'GPT-3.5-Turbo'] },
    { id: 'claude', name: 'Anthropic Claude', models: ['Claude 3.5 Sonnet', 'Claude 3 Opus', 'Claude 3 Haiku'] },
    { id: 'deepseek', name: 'DeepSeek', models: ['DeepSeek-V2', 'DeepSeek-Coder'] },
    { id: 'mistral', name: 'Mistral', models: ['Mixtral 8x7B', 'Mistral 7B Instruct'] },
    { id: 'semrush', name: 'SEMrush', models: ['API V3'] },
    { id: 'ahrefs', name: 'Ahrefs', models: ['API V3'] },
    { id: 'freepik', name: 'Freepik', models: ['API v2'] },
    { id: 'unsplash', name: 'Unsplash', models: ['API v1'] },
    { id: 'nanobanana', name: 'NanoBanana', models: ['API v1'] },
  ];

  apiConfigs = signal<{ [key in ApiProviderId]?: ApiConfig }>({});
  activeProvider = signal<ApiProviderId>('gemini');

  constructor() {
    this.loadFromStorage();
    runInInjectionContext(this.injector, () => {
      effect(() => {
        this.saveToStorage();
      });
    });
  }

  private loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const { configs, active } = JSON.parse(stored);
      this.apiConfigs.set(configs || {});
      this.activeProvider.set(active || 'gemini');
    }
  }

  private saveToStorage() {
    const data = {
      configs: this.apiConfigs(),
      active: this.activeProvider(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  
  updateConfig(providerId: ApiProviderId, key: string, model: string) {
    this.apiConfigs.update(configs => ({
      ...configs,
      [providerId]: { key, model },
    }));
  }

  setActiveProvider(providerId: ApiProviderId) {
    this.activeProvider.set(providerId);
  }

  async testConnection(providerId: ApiProviderId): Promise<{success: boolean, message: string}> {
    const config = this.apiConfigs()[providerId];
    if (!config || !config.key) {
      return { success: false, message: 'API Key is missing.' };
    }

    if (providerId === 'gemini') {
      try {
        const ai = new GoogleGenAI({apiKey: config.key});
        // A simple, low-cost call to verify the key
        await ai.models.generateContent({model: 'gemini-2.5-flash', contents: 'test'});
        return { success: true, message: 'Connection successful!' };
      } catch (e: any) {
        return { success: false, message: 'Connection failed. Check key or permissions.' };
      }
    }

    // Mock for other providers
    return new Promise(resolve => {
        setTimeout(() => {
            if (config.key.includes('valid')) { // simple mock logic
                resolve({ success: true, message: 'Mock connection successful!' });
            } else {
                resolve({ success: false, message: 'Mock connection failed. Use a key with "valid".' });
            }
        }, 500);
    });
  }
}