import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../services/product.service';

@Component({
  selector: 'app-product-detail-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-detail-modal.component.html',
  styleUrls: ['./product-detail-modal.component.css']
})
export class ProductDetailModalComponent {
  @Input() product!: Product;
  @Output() close = new EventEmitter<void>();

  adminPhone = '+49 89 1234 5678';
  adminEmail = 'sales@nexuspower.de';

  get whatsappUrl(): string {
    if (!this.product) return '';
    const text = encodeURIComponent(
      `Hello! I am interested in inquiring about the following hardware:\n\n` +
      `• Brand: ${this.product.brand}\n` +
      `• Name: ${this.product.name}\n` +
      `• Model: ${this.product.modelNumber}\n\n` +
      `Please let me know price and availability.`
    );
    return `https://wa.me/498912345678?text=${text}`;
  }

  get emailUrl(): string {
    if (!this.product) return '';
    const subject = encodeURIComponent(`Inquiry: ${this.product.brand} ${this.product.modelNumber}`);
    const body = encodeURIComponent(
      `Dear Sales Team,\n\n` +
      `I am interested in acquiring technical details and pricing for the following hardware:\n\n` +
      `• Product Name: ${this.product.name}\n` +
      `• Brand: ${this.product.brand}\n` +
      `• Model Number: ${this.product.modelNumber}\n\n` +
      `Please get in touch with me regarding this request.`
    );
    return `mailto:${this.adminEmail}?subject=${subject}&body=${body}`;
  }

  onClose(): void {
    this.close.emit();
  }
}
