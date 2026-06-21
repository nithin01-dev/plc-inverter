import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css']
})
export class CatalogComponent implements OnInit {
  products: Product[] = [];
  categories: string[] = ['All', 'PLC', 'Inverter', 'Display'];
  selectedCategory: string = 'All';
  searchTerm: string = '';
  loading: boolean = false;
  error: string = '';

  private searchSubject = new Subject<string>();

  @Output() viewProduct = new EventEmitter<Product>();

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.fetchProducts();

    // Set up search debounce for responsive, smooth typing search
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.fetchProducts();
    });
  }

  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.fetchProducts();
  }

  fetchProducts(): void {
    this.loading = true;
    this.error = '';
    this.productService.getProducts(this.selectedCategory, this.searchTerm).subscribe({
      next: (data) => {
        // Map backend relative image path to backend server URL
        this.products = data.map(product => ({
          ...product,
          imageUrl: product.imageUrl ? `http://localhost:5000${product.imageUrl}` : ''
        }));
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Could not load products. Please check if the backend API service is running.';
        this.loading = false;
      }
    });
  }

  openProductDetail(product: Product): void {
    this.viewProduct.emit(product);
  }
}
