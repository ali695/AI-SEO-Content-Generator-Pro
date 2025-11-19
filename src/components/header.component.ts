
import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, computed, signal, Input } from '@angular/core';
import { ThemeService } from '../services/theme.service';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { SettingsService, Country, Language } from '../services/settings.service';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { View } from '../app.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  host: {
    '(window:scroll)': 'onWindowScroll()',
    '(document:click)': 'onDocumentClick($event)'
  }
})
export class HeaderComponent {
  themeService = inject(ThemeService);
  apiService = inject(ApiService);
  settingsService = inject(SettingsService);
  authService = inject(AuthService);
  
  @Input({required: true}) activeView!: View;
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() viewChanged = new EventEmitter<View>();
  @Output() logout = new EventEmitter<void>();

  isScrolled = signal(false);
  isLoggedIn = this.authService.isLoggedIn;
  isCountryDropdownOpen = signal(false);
  isLangDropdownOpen = signal(false);

  isDashboardLayout = computed(() => {
    return this.isLoggedIn(); 
  });

  onWindowScroll() {
    this.isScrolled.set(window.scrollY > 10);
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }
  
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.country-dropdown-trigger')) {
      this.isCountryDropdownOpen.set(false);
    }
    if (!target.closest('.lang-dropdown-trigger')) {
      this.isLangDropdownOpen.set(false);
    }
  }
  
  selectCountry(country: Country) {
    this.settingsService.setCountry(country.code);
    this.isCountryDropdownOpen.set(false);
  }

  selectLanguage(lang: Language) {
    this.settingsService.setLanguage(lang.code);
    this.isLangDropdownOpen.set(false);
  }


  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}