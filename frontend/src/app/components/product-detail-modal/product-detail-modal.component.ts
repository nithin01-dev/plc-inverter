import {
  Component, Input, Output, EventEmitter,
  OnInit, OnDestroy, HostListener, ElementRef, AfterViewInit, inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../services/product.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-product-detail-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-detail-modal.component.html',
  styleUrls: ['./product-detail-modal.component.css']
})
export class ProductDetailModalComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() product!: Product;
  @Output() close = new EventEmitter<void>();

  readonly adminPhone = environment.contact.phone;
  readonly adminEmail = environment.contact.email;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Element that was focused before the modal opened — restored on close */
  private previousFocus: HTMLElement | null = null;

  ngOnInit(): void {
    // Prevent background scroll
    document.body.style.overflow = 'hidden';
    this.previousFocus = document.activeElement as HTMLElement;
  }

  ngAfterViewInit(): void {
    // Move focus into the modal for keyboard users
    const closeBtn = this.el.nativeElement.querySelector<HTMLElement>('.close-btn');
    closeBtn?.focus();
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
    this.previousFocus?.focus();
  }

  /** Close on Escape key */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.onClose();
  }

  get whatsappUrl(): string {
    if (!this.product) return '';
    const text = encodeURIComponent(
      `Hello! I am interested in inquiring about the following hardware:\n\n` +
      `• Brand: ${this.product.brand}\n` +
      `• Name: ${this.product.name}\n` +
      `• Model: ${this.product.modelNumber}\n\n` +
      `Please let me know price and availability.`
    );
    return `https://wa.me/${environment.contact.whatsappNumber}?text=${text}`;
  }

  get emailUrl(): string {
    if (!this.product) return '';
    const subject = encodeURIComponent(
      `Inquiry: ${this.product.brand} ${this.product.modelNumber}`
    );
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

  copyModelNumber(): void {
    if (!this.product?.modelNumber) return;
    navigator.clipboard.writeText(this.product.modelNumber).then(() => {
      // Brief visual feedback handled by CSS :active state
    }).catch(() => {
      // Clipboard API not available — silently ignore
    });
  }
}
