import { ChangeDetectionStrategy, Component, inject, signal, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ImageService, StockImageResult, ImageSearchOptions } from '../../services/image.service';
import { ToastMessage } from '../toast.component';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-unsplash',
  imports: [CommonModule, FormsModule],
  templateUrl: './unsplash.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnsplashComponent {
  private imageService = inject(ImageService);
  private apiService = inject(ApiService);
  @Output() toast = new EventEmitter<ToastMessage>();

  prompt = signal('office workspace');
  isLoading = signal(false);
  results = signal<StockImageResult[]>([]);
  orientation = signal<'any' | 'landscape' | 'portrait' | 'square'>('any');

  constructor() {
    this.search();
  }

  async search() {
    if (!this.prompt().trim()) {
      this.toast.emit({ type: 'error', message: 'Please enter a prompt.' });
      return;
    }
    
    if (!this.apiService.apiConfigs().unsplash?.key) {
        this.toast.emit({ type: 'error', message: 'Unsplash API Key is required.' });
        return;
    }

    this.isLoading.set(true);
    this.results.set([]);
    
    try {
      const options: ImageSearchOptions = {};
      if (this.orientation() !== 'any') {
        options.orientation = this.orientation();
      }
      const images = await this.imageService.searchImages(this.prompt(), 'unsplash', options);
      this.results.set(images);
    } catch (error) {
      this.toast.emit({ type: 'error', message: 'Failed to fetch images from Unsplash.' });
    } finally {
      this.isLoading.set(false);
    }
  }
}
