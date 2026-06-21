import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { CatalogComponent } from './pages/catalog/catalog.component';
import { ProductDetailModalComponent } from './components/product-detail-modal/product-detail-modal.component';
import { Product } from './services/product.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    CatalogComponent,
    ProductDetailModalComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Nexus Power Systems';
  selectedProduct: Product | null = null;
}
