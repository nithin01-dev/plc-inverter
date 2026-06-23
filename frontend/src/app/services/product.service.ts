import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Product {
  _id: string;
  name: string;
  category: 'PLC' | 'Inverter' | 'Display';
  brand: string;
  modelNumber: string;
  description: string;
  specs: { [key: string]: string };
  imageUrl: string;
  featured: boolean;
  createdAt: string;
}

export interface ProductsResponse {
  total: number;
  products: Product[];
}

export interface ProductFilters {
  category?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
  skip?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}/api/products`;

  constructor(private http: HttpClient) {}

  getProducts(filters: ProductFilters = {}): Observable<ProductsResponse> {
    let params = new HttpParams();

    if (filters.category && filters.category !== 'All') {
      params = params.set('category', filters.category);
    }
    if (filters.search) {
      params = params.set('search', filters.search);
    }
    if (filters.featured !== undefined) {
      params = params.set('featured', String(filters.featured));
    }
    if (filters.limit !== undefined) {
      params = params.set('limit', String(filters.limit));
    }
    if (filters.skip !== undefined) {
      params = params.set('skip', String(filters.skip));
    }

    return this.http.get<ProductsResponse>(this.apiUrl, { params });
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/api/categories`);
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  /** Resolve a relative image path to a full URL */
  resolveImageUrl(imageUrl: string): string {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${environment.apiUrl}${imageUrl}`;
  }
}
