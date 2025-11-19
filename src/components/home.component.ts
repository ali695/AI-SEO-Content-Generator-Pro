import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { View } from '../app.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  @Output() viewChanged = new EventEmitter<View>();

  features = [
    {
      icon: '⚙️',
      title: 'Real Keyword Intelligence',
      description: 'Generate thousands of localized keywords using AI-powered SERP analysis — no API required.'
    },
    {
      icon: '🏙️',
      title: 'Bulk Page Creator',
      description: 'Build 100s of pages at once for cities, products, or services with 900+ words of unique content per page.'
    },
    {
      icon: '🧠',
      title: 'Humanized AI Content',
      description: 'Write long-form SEO pages with natural language that is indistinguishable from human writing.'
    },
    {
      icon: '🌍',
      title: 'Global Language Support',
      description: 'Automatically research keywords and generate content in the local language for any country.'
    },
     {
      icon: '📈',
      title: 'Schema + Meta Builder',
      description: 'Visually create and export JSON-LD for Organizations, Products, Services, and Blogs in one click.'
    },
    {
      icon: '📤',
      title: 'Multiple Export Options',
      description: 'Export your generated content as HTML, DOCX, or structured JSON for easy integration with any CMS.'
    }
  ];

  testimonials = [
    {
      quote: "This tool is a game-changer for our agency. We've cut down content production time by 80% and are ranking for keywords we never thought possible.",
      name: 'Sarah K.',
      title: 'Head of SEO, Digital Growth Co.'
    },
    {
      quote: "As a solo entrepreneur, I wear many hats. AI Page Generator Pro is like having an entire content team in my corner. The bulk creator is pure magic for my local service pages.",
      name: 'Mike P.',
      title: 'Founder, EcoClean Solutions'
    },
    {
      quote: "The multilingual support is phenomenal. We launched in three new countries, and generating localized, high-quality content was the easiest part of the process.",
      name: 'Isabelle R.',
      title: 'Marketing Manager, Global Tech Inc.'
    }
  ];

  useCases = [
    {
      title: 'For Marketing Agencies',
      description: 'Scale content production for all your clients. Use the Bulk Creator to build out entire location-based or service-based websites in a fraction of the time.',
      icon: '🏢'
    },
    {
      title: 'For E-commerce Stores',
      description: 'Generate hundreds of unique product descriptions for Shopify, Amazon, or any other platform. Use the Blog Studio to create supporting content that drives traffic.',
      icon: '🛒'
    },
    {
      title: 'For Local Businesses',
      description: 'Dominate local search results. Create a dedicated, SEO-optimized page for every service you offer in every city you serve, effortlessly.',
      icon: '📍'
    }
  ];

  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}