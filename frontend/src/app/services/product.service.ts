import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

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

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:5000/api/products';

  constructor(private http: HttpClient) {}

  getProducts(category?: string, search?: string): Observable<Product[]> {
    let params = new HttpParams();
    
    if (category && category !== 'All') {
      params = params.set('category', category);
    }
    
    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<Product[]>(this.apiUrl, { params });
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }
}
