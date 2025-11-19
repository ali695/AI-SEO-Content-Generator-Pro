
import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { View } from '../app.component';

@Component({
  selector: 'app-features',
  imports: [CommonModule],
  templateUrl: './features.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturesComponent {
  @Output() viewChanged = new EventEmitter<View>();

  features = [
    { 
      id: 'keyword-studio',
      name: 'AI Keyword Studio',
      description: 'Discover thousands of relevant, multilingual keywords with real-time data powered by our AI-driven SERP analysis. No external API keys required to get started.',
      icon: '🔍'
    },
    { 
      id: 'dashboard',
      name: 'Advanced Content Generator',
      description: 'Generate complete 1200+ word articles, service pages, and product descriptions with correct meta tags, schema markup, and a natural, human-like tone.',
      icon: '✍️'
    },
    { 
      id: 'schema-builder',
      name: 'Automatic Schema Builder',
      description: 'Auto-builds valid JSON-LD for any content type. Supports Product, Service, LocalBusiness, and BlogPosting schemas with one click.',
      icon: '🧩'
    },
    { 
      id: 'bulk-creator',
      name: 'Bulk Creator Engine',
      description: 'Scale your content strategy by creating hundreds of unique, SEO-optimized pages for different cities, services, or products in a single operation.',
      icon: '🏙️'
    },
    { 
      id: 'ai-agent',
      name: 'AI Chat Assistant',
      description: 'Your context-aware co-pilot. Get help with editing, generating outlines, improving keywords, or rewriting paragraphs directly within your workflow.',
      icon: '🧠'
    },
    { 
      id: 'image-generator',
      name: 'AI Image Generator',
      description: 'Create unique, royalty-free images for your content with AI, or search from millions of high-quality stock photos without leaving the app.',
      icon: '🖼️'
    }
  ];

  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}
