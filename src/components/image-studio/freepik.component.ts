import { ChangeDetectionStrategy, Component, inject, signal, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ImageService, StockImageResult } from '../../services/image.service';
import { ToastMessage } from '../toast.component';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-freepik',
  imports: [CommonModule, FormsModule],
  templateUrl: './freepik.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FreepikComponent {
  private imageService = inject(ImageService);
  private apiService = inject(ApiService);
  @Output() toast = new EventEmitter<ToastMessage>();

  prompt = signal('minimalist abstract background');
  isLoading = signal(false);
  results = signal<StockImageResult[]>([]);

  constructor() {
    this.search();
  }

  async search() {
    if (!this.prompt().trim()) {
      this.toast.emit({ type: 'error', message: 'Please enter a prompt.' });
      return;
    }
    
    // Check for API Key
    if (!this.apiService.apiConfigs().freepik?.key) {
        this.toast.emit({ type: 'error', message: 'Freepik API Key is required.' });
        // In a real app, this would be handled by the app component's guard logic.
        return;
    }

    this.isLoading.set(true);
    this.results.set([]);
    
    try {
      const images = await this.imageService.searchImages(this.prompt(), 'freepik');
      this.results.set(images);
    } catch (error) {
      this.toast.emit({ type: 'error', message: 'Failed to fetch images from Freepik.' });
    } finally {
      this.isLoading.set(false);
    }
  }
}
