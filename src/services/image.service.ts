
import { Injectable } from '@angular/core';

export type ImageSource = 'unsplash' | 'freepik';

export interface StockImageResult {
  id: string;
  url: string;
  alt: string;
}

export interface ImageSearchOptions {
  orientation?: 'landscape' | 'portrait' | 'square';
  color?: string;
  collection?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ImageService {

  async searchImages(prompt: string, source: ImageSource, options: ImageSearchOptions = {}): Promise<StockImageResult[]> {
    console.log(`Searching ${source} for: "${prompt}" with options:`, options);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Return mock data
    return Array.from({ length: 8 }).map((_, i) => {
        const query = prompt.split(' ').join('+') || 'abstract';
        const seed = Date.now() + i;
        let width = 500;
        let height = 500;
        if (options.orientation === 'landscape') {
            width = 600;
            height = 400;
        } else if (options.orientation === 'portrait') {
            width = 400;
            height = 600;
        }
        
        let url = `https://picsum.photos/seed/${seed}/${width}/${height}`;
        if (options.color === 'black_and_white') {
            url += '?grayscale';
        }

        return {
            id: `${source}_${i}_${seed}`,
            url: url,
            alt: `A mock image for "${prompt}" from ${source}`
        };
    });
  }
}