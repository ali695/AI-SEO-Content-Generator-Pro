
import { ChangeDetectionStrategy, Component, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { View } from '../app.component';

interface NavItem {
  id: View;
  label: string;
  icon: string;
}

interface NavGroup {
    title: string;
    items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class SidebarComponent {
  isOpen = input.required<boolean>();
  activeView = input.required<View>();
  isCollapsed = input.required<boolean>();

  closeSidebar = output<void>();
  viewChanged = output<View>();
  toggleCollapse = output<void>();

  openSection = signal<string | null>('Content Creation');

  navGroups = signal<NavGroup[]>([
    {
      title: 'Main',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>' },
      ]
    },
    {
      title: 'Keyword Research',
      items: [
        { id: 'keyword-overview', label: 'Keyword Overview', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />' },
        { id: 'keyword-studio', label: 'Keyword Magic Tool', icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.898 20.572 16.5 21.75l-.398-1.178a3.375 3.375 0 0 0-2.455-2.456L12.75 18l1.178-.398a3.375 3.375 0 0 0 2.455-2.456L16.5 14.25l.398 1.178a3.375 3.375 0 0 0 2.456 2.456L20.25 18l-1.178.398a3.375 3.375 0 0 0-2.456 2.456Z" /></svg>' },
        { id: 'keyword-strategy-builder', label: 'Strategy Builder', icon: '<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>' },
        { id: 'position-tracking', label: 'Position Tracking', icon: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>' },
        { id: 'organic-traffic-insights', label: 'Traffic Insights', icon: '<path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>' },
        { id: 'lsi-generator', label: 'LSI Tool', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />' },
        { id: 'long-tail-generator', label: 'Long Tail Finder', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />' },
        { id: 'qa-finder', label: 'Q&A Finder', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />' },
      ]
    },
    {
      title: 'Content Creation',
      items: [
        { id: 'page-content-generator', label: 'Page Content', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m9.75 9.75h-4.5m4.5 3h-4.5M5.25 3h-1.5a1.125 1.125 0 00-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"></path>' },
        { id: 'product-content-writer', label: 'Product Content', icon: '<path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm-5 14H9v-2h6v2zm3-4H6v-2h12v2zm0-4H6V8h12v2z"/>' },
        { id: 'blogs', label: 'Blog Idea Generator', icon: '<path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>' },
        { id: 'content-analyzer', label: 'SEO Optimizer', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />' },
      ]
    },
    {
      title: 'Bulk Content',
      items: [
        { id: 'bulk-creator', label: 'Bulk Pages', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0l5.571 3-5.571 3m0 0l-5.571-3 5.571-3" />' },
        { id: 'bulk-product-pages', label: 'Bulk Product Pages', icon: '<path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"/>' },
        { id: 'bulk-meta-fields', label: 'Bulk Meta Fields', icon: '<path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 18V6h16v12H4z"/><path d="M6 10h12v2H6zm0 4h8v2H6z"/>' },
      ]
    },
    {
      title: 'AI Image Studio',
      items: [
        { id: 'image-generator', label: 'Image Generator', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>' },
        { id: 'freepik-integration', label: 'Freepik Integration', icon: '<path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/>' },
        { id: 'unsplash-integration', label: 'Unsplash Integration', icon: '<path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>' },
        { id: 'nanobanana-integration', label: 'NanoBanana API', icon: '<path d="M18 8c0-3.31-2.69-6-6-6S6 4.69 6 8c0 4.5 6 11 6 11s6-6.5 6-11zm-8 0c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2z"/>' },
        { id: 'ai-mockup-builder', label: 'AI Mockup Builder', icon: '<path d="M21 2H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7v2H8v2h8v-2h-2v-2h7c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H3V4h18v12z"/>' },
      ]
    },
    {
      title: 'Utilities',
      items: [
        { id: 'content-analyzer', label: 'Content Analyzer', icon: '<path d="M21.21 15.89l-1.42-1.42c-.54-.54-1.3-.8-2.1-.8H14V12h3.21c.8 0 1.56-.26 2.1-.8l1.42-1.42c.54-.54.8-1.3.8-2.1V4.5c0-1.93-1.57-3.5-3.5-3.5H5.5C3.57 1 2 2.57 2 4.5v15c0 1.93 1.57 3.5 3.5 3.5h11c1.93 0 3.5-1.57 3.5-3.5v-3.11c0-.8-.26-1.56-.8-2.1zM5.5 2C4.12 2 3 3.12 3 4.5v15c0 1.38 1.12 2.5 2.5 2.5h11c1.38 0 2.5-1.12 2.5-2.5V17c0 .28-.22.5-.5.5H14v-1.5c0-1.38-1.12-2.5-2.5-2.5H10V12h1.5c1.38 0 2.5-1.12 2.5-2.5V8h-3c-1.38 0-2.5-1.12-2.5-2.5V4h1.5c.28 0 .5.22.5.5v1c0 .83.67 1.5 1.5 1.5H12V3.5c0-.28-.22-.5-.5-.5H5.5c-.28 0-.5.22-.5.5v11c0 .28.22.5.5.5H8v1.5c0 1.38 1.12 2.5 2.5 2.5H12V19h2v.5c0 1.38-1.12 2.5-2.5 2.5H5.5z"/>' },
        { id: 'templates', label: 'Templates Library', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path>' },
        { id: 'schema-builder', label: 'Schema Builder', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75c0 3.28-2.69 5.94-6 5.94s-6-2.66-6-5.94C5.25 3.47 7.94.81 11.25.81s6 2.66 6 5.94zM11.25 23.19c2.7 0 4.86-.81 5.85-1.95M5.4 21.24c.99 1.14 3.15 1.95 5.85 1.95s4.86-.81 5.85-1.95M17.25 15c0 3.28-2.69 5.94-6 5.94s-6-2.66-6-5.94c0-3.28 2.69-5.94 6-5.94s6 2.66 6 5.94z" />' },
        { id: 'history', label: 'Logs / History', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>' },
        { id: 'connect-api', label: 'API Settings', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066 2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>' },
      ]
    },
    {
      title: 'System',
      items: [
         { id: 'help', label: 'Help Center', icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.546-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>' },
         { id: 'account-settings', label: 'Account Settings', icon: '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>' },
         { id: 'subscription', label: 'Subscription', icon: '<path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>' },
      ]
    }
  ]);
  
  onViewChanged(viewId: View) {
    this.viewChanged.emit(viewId);
  }

  onToggleCollapse() {
    this.toggleCollapse.emit();
  }

  onCloseSidebar() {
    this.closeSidebar.emit();
  }

  toggleSection(title: string) {
    this.openSection.update(current => current === title ? null : title);
  }
}