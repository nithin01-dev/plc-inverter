import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
  readonly currentYear = new Date().getFullYear();
  readonly phoneNumber = environment.contact.phone;
  readonly emailAddress = environment.contact.email;
  readonly officeAddress = environment.contact.officeAddress;
  readonly businessHours = environment.contact.businessHours;
  readonly whatsappUrl =
    `https://wa.me/${environment.contact.whatsappNumber}?text=` +
    encodeURIComponent('Hello, I am interested in your industrial power electronics products.');
}
