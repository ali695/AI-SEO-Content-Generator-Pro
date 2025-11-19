



import { Injectable, signal, effect, inject, Injector, runInInjectionContext } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiProviderId } from './api.service';

export type TemplateType = 'page' | 'blog' | 'keyword' | 'product' | 'service';

export interface Template {
  name: string;
  type: TemplateType;
  description: string;
  category: string;
  recommendedModel: ApiProviderId;
  settings: any;
}

const STORAGE_KEY = 'ai-page-gen-pro-templates';

@Injectable({
  providedIn: 'root',
})
export class TemplateService {
  private injector = inject(Injector);
  templates = signal<Template[]>([]);
  loadedTemplate = new Subject<Template>();

  constructor() {
    this.loadFromStorage();
    runInInjectionContext(this.injector, () => {
      effect(() => {
        this.saveToStorage();
      });
    });
  }

  private getInitialTemplates(): Template[] {
    return [
      // --- Keyword Research Templates ---
      { name: 'SERP Overview Report', category: 'Keyword Research', type: 'keyword', recommendedModel: 'gemini', description: 'Analyze top competitors for a keyword.', settings: { seedKeyword: 'best coffee maker' } },
      { name: 'Competitor Gap Analysis', category: 'Keyword Research', type: 'keyword', recommendedModel: 'ahrefs', description: 'Find keywords your competitors rank for, but you don\'t.', settings: { seedKeyword: 'yourdomain.com vs. competitor.com' } },
      { name: 'Long-Tail Cluster', category: 'Keyword Research', type: 'keyword', recommendedModel: 'gemini', description: 'Generate a list of long-tail keywords for a topic.', settings: { seedKeyword: 'content marketing' } },

      // --- Content Templates ---
      { name: 'SEO Blog Post', category: 'Content Creation', type: 'blog', recommendedModel: 'gemini', description: 'A well-rounded, 1200-word SEO-optimized article.', settings: { mainTopic: 'The Importance of Digital Marketing', contentTone: 'professional' } },
      { name: 'Product Page Content', category: 'Content Creation', type: 'product', recommendedModel: 'claude', description: 'Create persuasive content for a product.', settings: { products: 'Ergonomic Office Chair: Lumbar support, breathable mesh', generationMode: 'product', contentTone: 'persuasive' } },
      { name: 'Service Landing Page', category: 'Content Creation', type: 'service', recommendedModel: 'openai', description: 'Generate high-conversion copy for a service page.', settings: { services: 'Residential Plumbing Services', generationMode: 'service-pages', contentTone: 'professional' } },
      { name: 'Meta Optimization Card', category: 'Content Creation', type: 'page', recommendedModel: 'gemini', description: 'Generate click-worthy meta titles and descriptions.', settings: { mainTopic: 'How to Improve SEO', generationMode: 'blog', contentTone: 'seo-optimized' } },

      // --- Bulk Templates ---
      { name: 'eCommerce Bulk Sheet', category: 'Bulk Creation', type: 'product', recommendedModel: 'claude', description: 'Template for bulk-generating product descriptions from a CSV.', settings: { productKeywordData: 'Product SKU | Product Name | Feature 1, Feature 2', generationMode: 'product' } },
      { name: 'City Landing Page Generator', category: 'Bulk Creation', type: 'page', recommendedModel: 'gemini', description: 'Template for creating hundreds of local landing pages.', settings: { cityServiceData: 'City | Service', generationMode: 'city-service' } },
      
      // --- Utilities Templates ---
      { name: 'FAQ Schema Generator', category: 'Utilities', type: 'page', recommendedModel: 'gemini', description: 'Quickly generate FAQ schema for a list of questions.', settings: { schemaType: 'FAQPage' } },
      { name: 'Product Schema Generator', category: 'Utilities', type: 'product', recommendedModel: 'claude', description: 'Generate valid product schema from basic product info.', settings: { schemaType: 'Product' } },
      { name: 'Article Schema Generator', category: 'Utilities', type: 'blog', recommendedModel: 'openai', description: 'Generate valid article schema for a blog post.', settings: { schemaType: 'BlogPosting' } },

      // --- Shopify Store Bundle ---
      { name: 'Shopify - Standard Product', category: 'Shopify Store Bundle', type: 'product', recommendedModel: 'claude', description: 'SEO description with features and benefits for Shopify.', settings: { products: 'Handmade Leather Wallet: Premium leather, slim design', generationMode: 'product', contentTone: 'persuasive' } },
      { name: 'Shopify - Collection Page Intro', category: 'Shopify Store Bundle', type: 'page', recommendedModel: 'openai', description: 'Engaging SEO intro text for a product collection page.', settings: { mainTopic: 'Introduction to our Summer Collection', generationMode: 'blog', contentTone: 'friendly' } },
      { name: 'Shopify - About Us Page', category: 'Shopify Store Bundle', type: 'page', recommendedModel: 'gemini', description: 'Tell your brand story to connect with customers.', settings: { services: 'The Story of BrandName', cities: 'Global', generationMode: 'blog', contentTone: 'empathetic' } },
      { name: 'Shopify - FAQ Page', category: 'Shopify Store Bundle', type: 'page', recommendedModel: 'claude', description: 'Answer common questions about shipping, returns, and products.', settings: { mainTopic: 'FAQs about shipping and returns', generationMode: 'blog', contentTone: 'friendly' } },
      
      // --- Amazon Seller Pack ---
      { name: 'Amazon - Title & Bullets', category: 'Amazon Seller Pack', type: 'product', recommendedModel: 'claude', description: 'SEO title and 5 benefit-driven bullet points for Amazon.', settings: { products: 'Ergonomic Office Chair: Lumbar support, breathable mesh', generationMode: 'product', contentTone: 'persuasive' } },
      { name: 'Amazon - A+ Content Intro', category: 'Amazon Seller Pack', type: 'page', recommendedModel: 'openai', description: 'Brand story and product introduction for A+ content.', settings: { mainTopic: 'Introduction to the BrandLux Kitchenware Line', generationMode: 'blog', contentTone: 'empathetic' } },
      
      // --- Local SEO Kit ---
      { name: 'Local - GMB Service Description', category: 'Local SEO Kit', type: 'service', recommendedModel: 'gemini', description: 'Optimized description for a Google Business Profile service.', settings: { services: 'Emergency Plumbing Repair', generationMode: 'service-pages', contentTone: 'professional' } },
      { name: 'Local - City Landing Page', category: 'Local SEO Kit', type: 'page', recommendedModel: 'claude', description: 'Standard page for a local service business.', settings: { services: 'Plumbing Services', cities: 'Brooklyn', generationMode: 'city-service', contentTone: 'professional' } },
      { name: 'Local - "Near Me" Blog Post', category: 'Local SEO Kit', type: 'blog', recommendedModel: 'openai', description: 'A blog post targeting "[service] near me" style queries.', settings: { mainTopic: 'Finding the Best HVAC Repair Near You in Dallas', contentTone: 'friendly' } },
    ];
  }

  private loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.length > 0) {
          this.templates.set(parsed);
          return;
        }
      } catch (e) {
        console.error("Failed to load templates from storage", e);
      }
    }
    this.templates.set(this.getInitialTemplates());
  }

  private saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.templates()));
  }

  saveTemplate(template: Omit<Template, 'recommendedModel' | 'category'>) {
     const newTemplate: Template = {
      ...template,
      category: 'Custom',
      recommendedModel: 'gemini', // default
    };
    this.templates.update(templates => {
      const index = templates.findIndex(t => t.name === newTemplate.name);
      if (index > -1) {
        const newTemplates = [...templates];
        newTemplates[index] = newTemplate;
        return newTemplates;
      }
      return [...templates, newTemplate];
    });
  }

  deleteTemplate(templateName: string) {
    this.templates.update(templates => templates.filter(t => t.name !== templateName));
  }
  
  loadTemplate(templateName: string) {
    const template = this.templates().find(t => t.name === templateName);
    if (template) {
      this.loadedTemplate.next(template);
    }
  }
}