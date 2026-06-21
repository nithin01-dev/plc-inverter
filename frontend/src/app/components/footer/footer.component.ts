import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
  phoneNumber = '+49 89 1234 5678';
  emailAddress = 'sales@nexuspower.de';
  whatsappUrl = 'https://wa.me/498912345678?text=Hello,%20I%20am%20interested%20in%20your%20industrial%20power%20electronics%20products.';
  officeAddress = 'Gewerbepark Nord 14, 80333 Munich, Germany';
  businessHours = 'Mon - Fri: 8:00 - 17:00 CET';
}
