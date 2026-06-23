import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  readonly phoneNumber = environment.contact.phone;
  readonly whatsappUrl =
    `https://wa.me/${environment.contact.whatsappNumber}?text=` +
    encodeURIComponent('Hello, I am interested in your industrial power electronics products.');
}
