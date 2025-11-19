
import { ChangeDetectionStrategy, Component, EventEmitter, Output, signal, effect, inject, Injector, runInInjectionContext } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastMessage } from './toast.component';
import { AiService } from '../services/ai.service';

type SchemaType = 'BlogPosting' | 'Product' | 'LocalBusiness' | 'Service' | 'Organization';

@Component({
  selector: 'app-schema-meta-builder',
  imports: [CommonModule, FormsModule],
  templateUrl: './schema-meta-builder.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchemaMetaBuilderComponent {
  @Output() toast = new EventEmitter<ToastMessage>();
  private aiService = inject(AiService);
  private injector = inject(Injector);

  schemaType = signal<SchemaType>('Organization');
  autofillTopic = signal('AI Page Generator Pro');
  isAutofilling = signal(false);
  
  // Common
  name = signal('');
  description = signal('');
  url = signal('');

  // Blog
  headline = signal('My Awesome Blog Post');
  author = signal('John Doe');

  // Product
  brand = signal('WidgetCo');
  sku = signal('WID-001');
  price = signal('29.99');
  currency = signal('USD');
  availability = signal('https://schema.org/InStock');

  // LocalBusiness
  address = signal('123 Main St, Anytown, USA');
  phone = signal('555-123-4567');

  // Service
  serviceTypeInput = signal('Web Design');

  // Organization
  logoUrl = signal('');
  
  // Outputs
  jsonLd = signal<object>({});

  constructor() {
    runInInjectionContext(this.injector, () => {
      effect(() => this.generateSchema(), { allowSignalWrites: true });
    });
  }

  generateSchema() {
    const type = this.schemaType();
    let schema: object = {};

    switch(type) {
      case 'BlogPosting':
        schema = {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": this.headline(),
          "description": this.description(),
          "author": { "@type": "Person", "name": this.author() },
          "datePublished": new Date().toISOString().split('T')[0],
          "mainEntityOfPage": { "@type": "WebPage", "@id": this.url() }
        };
        break;
      case 'Product':
        schema = {
          "@context": "https://schema.org",
          "@type": "Product",
          "name": this.name(),
          "description": this.description(),
          "sku": this.sku(),
          "brand": { "@type": "Brand", "name": this.brand() },
          "offers": { 
            "@type": "Offer",
            "price": this.price(), 
            "priceCurrency": this.currency(),
            "availability": this.availability()
          }
        };
        break;
      case 'LocalBusiness':
        schema = {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": this.name(),
          "description": this.description(),
          "address": { "@type": "PostalAddress", "streetAddress": this.address() },
          "telephone": this.phone(),
          "url": this.url()
        };
        break;
      case 'Service':
        schema = {
          "@context": "https://schema.org",
          "@type": "Service",
          "name": this.name(),
          "serviceType": this.serviceTypeInput(),
          "description": this.description(),
          "provider": { "@type": "Organization", "name": this.brand() || "Our Company" }
        };
        break;
      case 'Organization':
        schema = {
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": this.name(),
          "url": this.url(),
          "logo": this.logoUrl(),
          "description": this.description(),
        };
        break;
    }

    this.jsonLd.set(schema);
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      this.toast.emit({ type: 'success', message: 'Copied to clipboard!' });
    });
  }

  async autofillWithAi() {
    if(!this.autofillTopic().trim()) {
        this.toast.emit({type: 'warning', message: 'Please enter a topic to autofill.'});
        return;
    }
    this.isAutofilling.set(true);
    try {
        const result = await this.aiService.autofillSchema(this.autofillTopic(), this.schemaType());
        
        // Update signals based on the result and schema type
        this.name.set(result.name || this.name());
        this.description.set(result.description || this.description());
        this.url.set(result.url || this.url());

        switch(this.schemaType()) {
            case 'BlogPosting':
                this.headline.set(result.headline || this.headline());
                this.author.set(result.author || this.author());
                break;
            case 'Product':
                this.brand.set(result.brand || this.brand());
                this.sku.set(result.sku || this.sku());
                this.price.set(result.price || this.price());
                this.currency.set(result.currency || this.currency());
                break;
            case 'LocalBusiness':
                this.address.set(result.address || this.address());
                this.phone.set(result.phone || this.phone());
                break;
            case 'Service':
                this.serviceTypeInput.set(result.serviceType || this.serviceTypeInput());
                this.brand.set(result.provider || this.brand());
                break;
            case 'Organization':
                this.logoUrl.set(result.logo || this.logoUrl());
                break;
        }
        
        this.toast.emit({ type: 'success', message: 'Fields autofilled by AI!' });
    } catch (e) {
        this.toast.emit({ type: 'error', message: 'AI autofill failed.' });
        console.error(e);
    } finally {
        this.isAutofilling.set(false);
    }
  }
}
