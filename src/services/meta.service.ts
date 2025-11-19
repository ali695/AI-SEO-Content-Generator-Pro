import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { View } from '../app.component';

@Injectable({
  providedIn: 'root'
})
export class MetaService {
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private readonly siteName = 'AI Page Generator Pro';

  updateTags(view: View) {
    let title = '';
    let description = '';

    switch (view) {
      case 'home':
        title = `Home | ${this.siteName}`;
        description = 'Generate entire SEO content ecosystems with AI. Create blogs, product pages, and bulk city pages in multiple languages.';
        break;
      case 'dashboard':
        title = `Dashboard | ${this.siteName}`;
        description = 'Your main control center for generating AI-powered content. Start a new project or review your history.';
        break;
      case 'blogs':
        title = `Blog Studio | ${this.siteName}`;
        description = 'Generate high-quality, SEO-optimized blog posts from a single topic with our step-by-step blog generation wizard.';
        break;
      case 'keyword-studio':
        title = `Keyword Studio | ${this.siteName}`;
        description = 'Discover thousands of keywords with AI-powered SERP analysis, volume estimation, and difficulty scoring.';
        break;
      case 'bulk-creator':
        title = `Bulk Page Creator | ${this.siteName}`;
        description = 'Create hundreds of unique, SEO-optimized pages for different cities, services, or products in a single operation.';
        break;
      case 'schema-builder':
        title = `Schema Builder | ${this.siteName}`;
        description = 'Visually create and export valid JSON-LD schema markup for any content type to improve your SEO.';
        break;
      case 'image-generator':
        title = `Image Generator | ${this.siteName}`;
        description = 'Find stock images or create unique, royalty-free images with AI to enhance your content.';
        break;
      case 'templates':
        title = `Templates | ${this.siteName}`;
        description = 'Browse and use professional presets to jumpstart your content creation for blogs, products, and landing pages.';
        break;
      case 'connect-api':
        title = `API Settings | ${this.siteName}`;
        description = 'Connect your API keys from various providers like OpenAI, Claude, and SEMrush to enhance your content generation.';
        break;
       case 'features':
        title = `Features | ${this.siteName}`;
        description = 'Explore the powerful features of AI Page Generator Pro, including our keyword studio, bulk creator, and schema builder.';
        break;
      case 'pricing':
        title = `Pricing | ${this.siteName}`;
        description = 'Find the perfect plan for your needs. We offer flexible pricing for individuals, teams, and enterprises.';
        break;
      case 'contact':
        title = `Contact Us | ${this.siteName}`;
        description = 'Get in touch with our team for support, sales inquiries, or feedback.';
        break;
      default:
        title = `${view.replace('-', ' ').replace(/\b\w/g, char => char.toUpperCase())} | ${this.siteName}`;
        description = 'The modern SaaS platform for generating complete content ecosystems.';
        break;
    }

    this.titleService.setTitle(title);
    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'twitter:title', content: title });
    this.metaService.updateTag({ property: 'twitter:description', content: description });
  }
}