
import { ChangeDetectionStrategy, Component, signal, effect, computed, inject, Injector, runInInjectionContext } from '@angular/core';
import { HeaderComponent } from './components/header.component';
import { SidebarComponent } from './components/sidebar.component';
import { DashboardComponent } from './components/dashboard.component';
import { ThemeService } from './services/theme.service';
import { ApiSettingsComponent } from './components/api-settings.component';
import { TemplatesComponent } from './components/templates.component';
import { LogsComponent } from './components/logs.component';
import { ImageGeneratorComponent } from './components/image-generator.component';
import { HelpComponent } from './components/help.component';
import { ToastComponent, ToastMessage } from './components/toast.component';
import { BlogsComponent } from './components/blogs.component';
import { KeywordStudioComponent } from './components/keyword-studio.component';
import { FooterComponent } from './components/footer.component';
import { AiAgentComponent } from './components/ai-agent.component';
import { SchemaMetaBuilderComponent } from './components/schema-meta-builder.component';
import { HomeComponent } from './components/home.component';
import { BulkPageBuilderComponent } from './components/bulk-page-builder.component';
import { AuthService } from './services/auth.service';
import { FeaturesComponent } from './components/features.component';
import { ToolsComponent } from './components/tools.component';
import { PricingComponent } from './components/pricing.component';
import { LoginComponent } from './components/login.component';
import { BreadcrumbComponent } from './components/breadcrumb.component';
import { ContactComponent } from './components/contact.component';
import { ContentAnalyzerComponent } from './components/free-tools/content-analyzer.component';
import { LsiKeywordGeneratorComponent } from './components/free-tools/lsi-keyword-generator.component';
import { LongTailGeneratorComponent } from './components/free-tools/long-tail-generator.component';
import { QaKeywordFinderComponent } from './components/free-tools/qa-keyword-finder.component';
import { ShortTailClustererComponent } from './components/free-tools/short-tail-clusterer.component';
import { SignupComponent } from './components/signup.component';
import { AiAgentService } from './services/ai-agent.service';
import { MetaService } from './services/meta.service';
import { ApiService } from './services/api.service';

// New Component Imports
import { KeywordOverviewComponent } from './components/keyword-overview.component';
import { KeywordStrategyBuilderComponent } from './components/keyword-strategy-builder.component';
import { PositionTrackingComponent } from './components/position-tracking.component';
import { OrganicTrafficInsightsComponent } from './components/organic-traffic-insights.component';
import { PageContentGeneratorComponent } from './components/page-content-generator.component';
import { ProductContentWriterComponent } from './components/product-content-writer.component';
import { BulkProductPagesComponent } from './components/bulk-product-pages.component';
import { BulkMetaFieldsComponent } from './components/bulk-meta-fields.component';
import { FreepikComponent } from './components/image-studio/freepik.component';
import { UnsplashComponent } from './components/image-studio/unsplash.component';
import { NanobananaComponent } from './components/image-studio/nanobanana.component';
import { AiMockupBuilderComponent } from './components/image-studio/ai-mockup-builder.component';
import { AccountSettingsComponent } from './components/system/account-settings.component';
import { SubscriptionComponent } from './components/system/subscription.component';


export type View = 'dashboard' | 'blogs' | 'keyword-studio' | 'schema-builder' | 'connect-api' | 'templates' | 'history' | 'image-generator' | 'help' | 'bulk-creator' | 'home' | 'features' | 'tools' | 'pricing' | 'login' | 'signup' | 'contact' 
// Free Tools
| 'content-analyzer' | 'lsi-generator' | 'long-tail-generator' | 'qa-finder' | 'short-tail-clusterer'
// New Keyword Research Tools
| 'keyword-overview' | 'keyword-strategy-builder' | 'position-tracking' | 'organic-traffic-insights'
// New Content Creation Tools
| 'page-content-generator' | 'product-content-writer'
// New Bulk Tools
| 'bulk-product-pages' | 'bulk-meta-fields'
// New Image Studio Tools
| 'freepik-integration' | 'unsplash-integration' | 'nanobanana-integration' | 'ai-mockup-builder'
// New System
| 'account-settings' | 'subscription';

const viewsRequiringSemrush = new Set<View>(['keyword-strategy-builder', 'position-tracking']);
const viewsRequiringAhrefs = new Set<View>(['organic-traffic-insights']);
const viewsRequiringFreepik = new Set<View>(['freepik-integration']);
const viewsRequiringUnsplash = new Set<View>(['unsplash-integration']);
const viewsRequiringNanoBanana = new Set<View>(['nanobanana-integration']);

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HeaderComponent, 
    SidebarComponent, 
    DashboardComponent,
    BlogsComponent,
    ApiSettingsComponent,
    TemplatesComponent,
    LogsComponent,
    ImageGeneratorComponent,
    HelpComponent,
    ToastComponent,
    KeywordStudioComponent,
    FooterComponent,
    AiAgentComponent,
    SchemaMetaBuilderComponent,
    HomeComponent,
    BulkPageBuilderComponent,
    FeaturesComponent,
    ToolsComponent,
    PricingComponent,
    LoginComponent,
    SignupComponent,
    BreadcrumbComponent,
    ContactComponent,
    ContentAnalyzerComponent,
    LsiKeywordGeneratorComponent,
    LongTailGeneratorComponent,
    QaKeywordFinderComponent,
    ShortTailClustererComponent,
    // New Components
    KeywordOverviewComponent,
    KeywordStrategyBuilderComponent,
    PositionTrackingComponent,
    OrganicTrafficInsightsComponent,
    PageContentGeneratorComponent,
    ProductContentWriterComponent,
    BulkProductPagesComponent,
    BulkMetaFieldsComponent,
    FreepikComponent,
    UnsplashComponent,
    NanobananaComponent,
    AiMockupBuilderComponent,
    AccountSettingsComponent,
    SubscriptionComponent
  ],
})
export class AppComponent {
  private authService = inject(AuthService);
  themeService = inject(ThemeService); // Injected to initialize it
  private injector = inject(Injector);
  private aiAgentService = inject(AiAgentService);
  private metaService = inject(MetaService);
  private apiService = inject(ApiService);

  isSidebarOpen = signal(false);
  isSidebarCollapsed = signal(false);
  activeView = signal<View>('home');
  toast = signal<ToastMessage | null>(null);

  isDashboardLayout = computed(() => {
    const publicViews: View[] = ['home', 'features', 'tools', 'pricing', 'login', 'signup', 'contact'];
    return this.authService.isLoggedIn() && !publicViews.includes(this.activeView());
  });

  constructor() {
    runInInjectionContext(this.injector, () => {
      const storedCollapse = localStorage.getItem('isSidebarCollapsed');
      if (storedCollapse) {
        this.isSidebarCollapsed.set(JSON.parse(storedCollapse));
      }

      effect(() => {
        const request = this.aiAgentService.viewChangeRequest();
        if (request) {
            this.changeView(request.view);
        }
      });
      
      effect(() => {
        const currentToast = this.toast();
        if (currentToast) {
          setTimeout(() => {
            this.toast.set(null);
          }, 3000);
        }
      });

      effect(() => {
        this.metaService.updateTags(this.activeView());
      });

      effect(() => {
        localStorage.setItem('isSidebarCollapsed', JSON.stringify(this.isSidebarCollapsed()));
      });
    });

    // Handle initial view based on auth state
    if (this.authService.isLoggedIn()) {
        this.activeView.set('dashboard');
    }
  }

  toggleSidebar() {
    this.isSidebarOpen.update(value => !value);
  }
  
  toggleSidebarCollapse() {
    this.isSidebarCollapsed.update(value => !value);
  }

  changeView(view: View) {
    const dashboardViews: View[] = [
        'dashboard', 'blogs', 'keyword-studio', 'schema-builder', 'connect-api', 
        'templates', 'history', 'image-generator', 'help', 'bulk-creator', 
        'content-analyzer', 'lsi-generator', 'long-tail-generator', 'qa-finder', 'short-tail-clusterer',
        'keyword-overview', 'keyword-strategy-builder', 'position-tracking', 'organic-traffic-insights',
        'page-content-generator', 'product-content-writer', 'bulk-product-pages', 'bulk-meta-fields',
        'freepik-integration', 'unsplash-integration', 'nanobanana-integration', 'ai-mockup-builder',
        'account-settings', 'subscription'
    ];
    
    if (dashboardViews.includes(view) && !this.authService.isLoggedIn()) {
      this.toast.set({type: 'info', message: 'Please log in to access the dashboard.'});
      this.activeView.set('login');
      return;
    }
    
    // API Key Checks
    const configs = this.apiService.apiConfigs();
    if (viewsRequiringSemrush.has(view) && !configs.semrush?.key) {
        this.toast.set({type: 'error', message: 'SEMrush API Key required for this tool.'});
        this.activeView.set('connect-api');
        return;
    }
    if (viewsRequiringAhrefs.has(view) && !configs.ahrefs?.key) {
        this.toast.set({type: 'error', message: 'Ahrefs API Key required for this tool.'});
        this.activeView.set('connect-api');
        return;
    }
     if (viewsRequiringFreepik.has(view) && !configs.freepik?.key) {
        this.toast.set({type: 'error', message: 'Freepik API Key required for this tool.'});
        this.activeView.set('connect-api');
        return;
    }
     if (viewsRequiringUnsplash.has(view) && !configs.unsplash?.key) {
        this.toast.set({type: 'error', message: 'Unsplash API Key required for this tool.'});
        this.activeView.set('connect-api');
        return;
    }
     if (viewsRequiringNanoBanana.has(view) && !configs.nanobanana?.key) {
        this.toast.set({type: 'error', message: 'NanoBanana API Key required for this tool.'});
        this.activeView.set('connect-api');
        return;
    }
    
    this.activeView.set(view);
    this.isSidebarOpen.set(false); // Close sidebar on navigation
  }

  showToast(toast: ToastMessage) {
    this.toast.set(toast);
  }

  handleLogin() {
    this.authService.login();
    this.changeView('dashboard');
    this.showToast({type: 'success', message: 'Welcome back!'});
  }
  
  handleSignup() {
    this.authService.login(); // Simulate login on signup
    this.changeView('dashboard');
    this.showToast({type: 'success', message: 'Welcome to AI Page Generator Pro!'});
  }

  handleLogout() {
    this.authService.logout();
    this.changeView('home');
     this.showToast({type: 'info', message: 'You have been logged out.'});
  }
}