import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product, ProductsResponse } from '../../services/product.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css']
})
export class CatalogComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  categories: string[] = ['All', 'PLC', 'Inverter', 'Display'];
  selectedCategory: string = 'All';
  searchTerm: string = '';
  loading: boolean = false;
  error: string = '';
  totalCount: number = 0;

  readonly whatsappUrl =
    `https://wa.me/${environment.contact.whatsappNumber}?text=` +
    encodeURIComponent('Hello, I am interested in your industrial power electronics products.');

  private searchSubject = new Subject<string>();
  private subscriptions = new Subscription();

  @Output() viewProduct = new EventEmitter<Product>();

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getCategories().subscribe({
      next: (cats: string[]) => { this.categories = cats; },
      error: () => { /* static fallback already in place */ }
    });

    const searchSub = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),   // now compares "PLC|" vs "Inverter|" — works correctly
      switchMap((): ReturnType<ProductService['getProducts']> => {
        this.loading = true;
        this.error = '';
        return this.productService.getProducts({
          category: this.selectedCategory,
          search: this.searchTerm.trim() || undefined
        });
      })
    ).subscribe({
      next: (response: ProductsResponse) => {
        this.totalCount = response.total;
        this.products = response.products.map((p: Product) => ({
          ...p,
          imageUrl: this.productService.resolveImageUrl(p.imageUrl)
        }));
        this.loading = false;
      },
      error: (err: unknown) => {
        console.error(err);
        this.error = 'Could not load products. Please check if the backend API service is running.';
        this.loading = false;
      }
    });

    this.subscriptions.add(searchSub);
    this.triggerFetch();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onSearchChange(): void { this.triggerFetch(); }
  clearSearch(): void { this.searchTerm = ''; this.triggerFetch(); }
  selectCategory(category: string): void { this.selectedCategory = category; this.triggerFetch(); }
  resetFilters(): void { this.selectedCategory = 'All'; this.searchTerm = ''; this.triggerFetch(); }

  triggerFetch(): void {
    // Emit "category|searchTerm" so distinctUntilChanged can compare real values
    this.searchSubject.next(`${this.selectedCategory}|${this.searchTerm.trim()}`);
  }

  openProductDetail(product: Product): void { this.viewProduct.emit(product); }

  getWhatsappUrl(product: Product): string {
    const text = encodeURIComponent(
      `Hello! I am interested in:\n• ${product.brand} — ${product.name}\n• Model: ${product.modelNumber}\n\nPlease provide price and availability.`
    );
    return `https://wa.me/${environment.contact.whatsappNumber}?text=${text}`;
  }
}
