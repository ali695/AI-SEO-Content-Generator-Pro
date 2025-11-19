import { Injectable, signal, effect, inject, Injector, runInInjectionContext } from '@angular/core';

export interface Country {
  code: string;
  name: string;
  flag: string;
}

export interface Language {
  code: string;
  name: string;
}

const STORAGE_KEY = 'ai-page-gen-pro-settings';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private injector = inject(Injector);

  countries: Country[] = [
    { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
    { code: 'US', name: 'USA', flag: '🇺🇸' },
    { code: 'GB', name: 'UK', flag: '🇬🇧' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪' },
    { code: 'FR', name: 'France', flag: '🇫🇷' },
    { code: 'ES', name: 'Spain', flag: '🇪🇸' },
    { code: 'IT', name: 'Italy', flag: '🇮🇹' },
    { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
    { code: 'JP', name: 'Japan', flag: '🇯🇵' },
    { code: 'CN', name: 'China', flag: '🇨🇳' },
    { code: 'IN', name: 'India', flag: '🇮🇳' },
    { code: 'TR', name: 'Turkey', flag: '🇹🇷' },
    { code: 'AE', name: 'UAE', flag: '🇦🇪' }
  ];

  languages: Language[] = [
    { code: 'en', name: 'English' },
    { code: 'de', name: 'Deutsch' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' },
    { code: 'tr', name: 'Türkçe' },
    { code: 'ar', name: 'عربي' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'zh', name: '中文' },
    { code: 'ur', name: 'اردو' },
    { code: 'ja', name: '日本語' }
  ];
  
  // Signals for global state
  country = signal<Country>(this.countries[0]);
  language = signal<Language>(this.languages[0]);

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
      try {
        const { countryCode, languageCode } = JSON.parse(stored);
        const foundCountry = this.countries.find(c => c.code === countryCode) || this.countries[0];
        const foundLanguage = this.languages.find(l => l.code === languageCode) || this.languages[0];
        this.country.set(foundCountry);
        this.language.set(foundLanguage);
      } catch (e) {
        console.error("Failed to load settings from storage", e);
        this.country.set(this.countries[0]);
        this.language.set(this.languages[0]);
      }
    }
  }

  private saveToStorage() {
    const data = {
      countryCode: this.country().code,
      languageCode: this.language().code,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  setCountry(countryCode: string) {
    const foundCountry = this.countries.find(c => c.code === countryCode);
    if (foundCountry) {
      this.country.set(foundCountry);
    }
  }

  setLanguage(languageCode: string) {
    const foundLanguage = this.languages.find(l => l.code === languageCode);
    if (foundLanguage) {
      this.language.set(foundLanguage);
    }
  }
}