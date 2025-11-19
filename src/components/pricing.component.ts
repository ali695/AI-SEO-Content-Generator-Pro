
import { ChangeDetectionStrategy, Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { View } from '../app.component';

@Component({
  selector: 'app-pricing',
  imports: [CommonModule],
  templateUrl: './pricing.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingComponent {
  @Output() viewChanged = new EventEmitter<View>();
  
  billingCycle = signal<'monthly' | 'yearly'>('monthly');

  plans = [
    {
      name: 'Free',
      price: { monthly: 0, yearly: 0 },
      description: 'For individuals and hobbyists starting out.',
      features: [
        '10 pages/month',
        'Basic Keyword Research',
        'Standard AI Models',
        'Community Support'
      ],
      cta: 'Get Started'
    },
    {
      name: 'Pro',
      price: { monthly: 29, yearly: 290 },
      description: 'For professionals and small teams who need more power.',
      features: [
        '500 pages/month',
        'Keyword Studio Pro',
        'Bulk Generation Tools',
        'Priority Support',
        'Access to Premium Models'
      ],
      cta: 'Upgrade to Pro'
    },
    {
      name: 'Enterprise',
      price: { monthly: -1, yearly: -1 }, // -1 for "Custom"
      description: 'For large organizations with custom needs.',
      features: [
        'Unlimited Pages',
        'Full API Access',
        'Dedicated Team Seats',
        'Custom Integrations',
        '24/7 Priority Support'
      ],
      cta: 'Contact Sales'
    }
  ];

  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}
