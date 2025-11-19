
import { ChangeDetectionStrategy, Component, inject, signal, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, ApiProviderId } from '../services/api.service';
import { ToastMessage } from './toast.component';

@Component({
  selector: 'app-api-settings',
  templateUrl: './api-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
})
export class ApiSettingsComponent {
  apiService = inject(ApiService);
  @Output() toast = new EventEmitter<ToastMessage>();

  // Local state for testing status to avoid complex signal structures
  testStatus = signal<{ [key in ApiProviderId]?: { testing: boolean; status?: 'success' | 'error'; message?: string } }>({});

  updateKey(providerId: ApiProviderId, event: Event) {
    const key = (event.target as HTMLInputElement).value;
    const model = this.apiService.apiConfigs()[providerId]?.model || this.apiService.providers.find(p => p.id === providerId)!.models[0];
    this.apiService.updateConfig(providerId, key, model);
  }

  updateModel(providerId: ApiProviderId, event: Event) {
    const model = (event.target as HTMLSelectElement).value;
    const key = this.apiService.apiConfigs()[providerId]?.key || '';
    this.apiService.updateConfig(providerId, key, model);
  }

  setActive(providerId: ApiProviderId) {
    this.apiService.setActiveProvider(providerId);
    this.toast.emit({type: 'info', message: `${this.apiService.providers.find(p=>p.id === providerId)?.name} is now active.`});
  }

  async test(providerId: ApiProviderId) {
    this.testStatus.update(s => ({ ...s, [providerId]: { testing: true } }));
    
    const result = await this.apiService.testConnection(providerId);

    this.testStatus.update(s => ({ 
      ...s, 
      [providerId]: { 
        testing: false, 
        status: result.success ? 'success' : 'error',
        message: result.message
      } 
    }));

    this.toast.emit({ type: result.success ? 'success' : 'error', message: result.message });
    
    // Clear status message after a few seconds
    setTimeout(() => {
      this.testStatus.update(s => ({ ...s, [providerId]: { testing: false } }));
    }, 4000);
  }
}