
import { ChangeDetectionStrategy, Component, inject, signal, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ImageService, ImageSource, StockImageResult, ImageSearchOptions } from '../services/image.service';
import { AiService, ImageGenerationResult } from '../services/ai.service';
import { ToastMessage } from './toast.component';
import { View } from '../app.component';

type GenerationMode = 'search' | 'ai';

@Component({
  selector: 'app-image-generator',
  templateUrl: './image-generator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
})
export class ImageGeneratorComponent {
  private imageService = inject(ImageService);
  private aiService = inject(AiService);
  @Output() toast = new EventEmitter<ToastMessage>();
  @Output() viewChanged = new EventEmitter<View>();

  mode = signal<GenerationMode>('ai');
  prompt = signal('');
  isLoading = signal(false);
  results = signal<(StockImageResult | ImageGenerationResult)[]>([]);
  
  // Search filters
  searchSource = signal<ImageSource>('unsplash');
  searchOrientation = signal<'any' | 'landscape' | 'portrait' | 'square'>('any');
  searchColor = signal('any');
  searchCollection = signal('');
  
  // AI filters
  aiSource = signal<'gemini'>('gemini');
  style = signal('realistic');
  orientation = signal('square');

  // Modal state
  selectedImage = signal<StockImageResult | ImageGenerationResult | null>(null);

  async generate() {
    if (!this.prompt().trim()) {
      this.toast.emit({ type: 'error', message: 'Please enter a prompt.' });
      return;
    }

    this.isLoading.set(true);
    this.results.set([]);
    
    try {
      if (this.mode() === 'search') {
          const options: ImageSearchOptions = {};
          if (this.searchOrientation() !== 'any') {
              options.orientation = this.searchOrientation() as 'landscape' | 'portrait' | 'square';
          }
          if (this.searchColor() !== 'any') {
              options.color = this.searchColor();
          }
          if (this.searchCollection().trim()) {
              options.collection = this.searchCollection().trim();
          }
          const images = await this.imageService.searchImages(this.prompt(), this.searchSource(), options);
          this.results.set(images);
      } else { // AI mode
          const images = await this.aiService.generateImage(this.prompt(), this.style(), this.orientation());
          if (images.length === 0) {
            throw new Error("AI returned no images, falling back.");
          }
          this.results.set(images);
      }
    } catch (error: any) {
       if (error.message.includes('API_KEY_MISSING')) {
            this.toast.emit({ type: 'error', message: 'API Key missing. Please add it in settings.' });
            this.viewChanged.emit('connect-api');
       } else {
            this.toast.emit({ type: 'warning', message: 'AI generation failed. Falling back to stock images.' });
            console.error(error);
             try {
                const images = await this.imageService.searchImages(this.prompt(), this.searchSource());
                this.results.set(images);
            } catch (fallbackError) {
                this.toast.emit({ type: 'error', message: 'Failed to fetch images.' });
                console.error(fallbackError);
            }
       }
    } finally {
      this.isLoading.set(false);
    }
  }

  async downloadImage(url: string, alt: string) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = alt.replace(/\s+/g, '-').toLowerCase() + '.jpg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
        this.toast.emit({type: 'success', message: 'Image download started.'});
    } catch (error) {
        this.toast.emit({type: 'error', message: 'Could not download image.'});
        console.error('Download failed', error);
    }
  }

  copyUrl(url: string) {
    // Cannot copy data URLs in all browsers, so we show a message.
    if (url.startsWith('data:')) {
        this.toast.emit({type: 'warning', message: 'Cannot copy URL for AI-generated images.'});
        return;
    }
    navigator.clipboard.writeText(url).then(() => {
      this.toast.emit({ type: 'success', message: 'Image URL copied!' });
    });
  }

  shareImage(platform: 'twitter' | 'facebook' | 'linkedin', imageUrl: string, prompt: string) {
    if (imageUrl.startsWith('data:')) {
      this.toast.emit({ type: 'warning', message: 'AI images must be downloaded before sharing.' });
      return;
    }

    const encodedUrl = encodeURIComponent(imageUrl);
    const encodedPrompt = encodeURIComponent(`Check out this image I found with AI Page Generator Pro: ${prompt}`);
    let shareUrl = '';

    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedPrompt}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedPrompt}`;
        break;
    }

    window.open(shareUrl, '_blank', 'width=600,height=400');
  }

  openModal(image: StockImageResult | ImageGenerationResult) {
    this.selectedImage.set(image);
  }

  closeModal() {
    this.selectedImage.set(null);
  }
}