
import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { View } from '../app.component';

@Component({
  selector: 'app-breadcrumb',
  imports: [CommonModule],
  templateUrl: './breadcrumb.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent {
  @Input({ required: true }) set currentView(view: View) {
    this.view.set(view);
  }

  private view = signal<View>('dashboard');

  breadcrumbs = computed(() => {
    const view = this.view();
    const formattedView = view
      .replace(/-/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
    
    return [
      { label: 'Home', view: 'home' },
      { label: 'Dashboard', view: 'dashboard' },
      { label: formattedView, view: view, isCurrent: true }
    ].filter((item, index, arr) => {
        if (item.view === 'home') return false; // Never show home in dashboard breadcrumb
        if (item.view === 'dashboard' && view === 'dashboard') return false; // Don't show Dashboard > Dashboard
        if (index > 0 && item.view === arr[index-1].view) return false;
        return true;
    });

  });
}
