
import { Injectable, signal, effect, PLATFORM_ID, Inject, Injector, runInInjectionContext, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  isBrowser = isPlatformBrowser(this.platformId);
  private injector = inject(Injector);
  
  theme = signal<'light' | 'dark'>(this.getInitialTheme());

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    runInInjectionContext(this.injector, () => {
      effect(() => {
        if (this.isBrowser) {
          const currentTheme = this.theme();
          localStorage.setItem('theme', currentTheme);
          if (currentTheme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      });
    });
  }

  private getInitialTheme(): 'light' | 'dark' {
    if (this.isBrowser) {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme === 'dark' || storedTheme === 'light') {
        return storedTheme;
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light'; // Default for server-side
  }

  toggleTheme() {
    this.theme.update(current => (current === 'light' ? 'dark' : 'light'));
  }
}