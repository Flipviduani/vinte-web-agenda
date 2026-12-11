import { Component } from '@angular/core';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  imports: [
    Navbar
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {}
