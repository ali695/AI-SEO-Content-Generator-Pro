
import { ChangeDetectionStrategy, Component, inject, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TemplateService, Template } from '../services/template.service';
import { ToastMessage } from './toast.component';
import { View } from '../app.component';


@Component({
  selector: 'app-templates',
  templateUrl: './templates.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class TemplatesComponent {
  templateService = inject(TemplateService);
  @Output() toast = new EventEmitter<ToastMessage>();
  @Output() viewChanged = new EventEmitter<View>();

  selectedTemplate = signal<Template | null>(null);
  activeCategory = signal<string>('All');

  categories = computed(() => {
    const allTemplates = this.templateService.templates();
    const uniqueCategories = [...new Set(allTemplates.map(t => t.category || 'Other'))];
    return ['All', ...uniqueCategories];
  });

  filteredTemplates = computed(() => {
    const category = this.activeCategory();
    if (category === 'All') {
      return this.templateService.templates();
    }
    return this.templateService.templates().filter(t => t.category === category);
  });

  loadTemplate(name: string) {
    const template = this.templateService.templates().find(t => t.name === name);
    if (template) {
      this.templateService.loadTemplate(name);
      
      if (template.type === 'page' || template.type === 'product') {
        this.viewChanged.emit('dashboard');
      } else if (template.type === 'blog' || template.type === 'keyword') {
        this.viewChanged.emit('blogs');
      }
    }
  }

  deleteTemplate(name: string) {
    if (confirm(`Are you sure you want to delete the "${name}" template?`)) {
      this.templateService.deleteTemplate(name);
      this.toast.emit({ type: 'info', message: `Template "${name}" deleted.` });
    }
  }

  previewTemplate(template: Template) {
    this.selectedTemplate.set(template);
  }

  closeModal() {
    this.selectedTemplate.set(null);
  }
}