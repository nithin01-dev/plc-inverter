import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  phoneNumber = '+49 89 1234 5678';
  whatsappUrl = 'https://wa.me/498912345678?text=Hello,%20I%20am%20interested%20in%20your%20industrial%20power%20electronics%20products.';
}
