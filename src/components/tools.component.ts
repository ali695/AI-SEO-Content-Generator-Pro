
import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { View } from '../app.component';

@Component({
  selector: 'app-tools',
  imports: [CommonModule],
  templateUrl: './tools.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolsComponent {
  @Output() viewChanged = new EventEmitter<View>();
  
  tools = [
    {
      id: 'dashboard',
      name: 'Single Page Generator',
      description: 'Create a single, long-form SEO page from a topic, service, or product.',
      icon: '📄'
    },
    {
      id: 'bulk-creator',
      name: 'Bulk Page Creator',
      description: 'Generate hundreds of localized pages for services, cities, or products at once.',
      icon: '🏙️'
    },
    {
      id: 'blogs',
      name: 'Blog Studio',
      description: 'A step-by-step wizard to generate blog ideas, outlines, and full 1200+ word articles.',
      icon: '📰'
    },
    {
      id: 'keyword-studio',
      name: 'Keyword Studio',
      description: 'Perform deep keyword research with AI-powered SERP analysis and clustering.',
      icon: '🔍'
    },
    {
      id: 'schema-builder',
      name: 'Schema Builder',
      description: 'Visually create and export valid JSON-LD for any content type.',
      icon: '🧩'
    },
    {
      id: 'image-generator',
      name: 'Image Generator',
      description: 'Find stock images or create original, royalty-free visuals with AI.',
      icon: '🖼️'
    }
  ];

  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}
