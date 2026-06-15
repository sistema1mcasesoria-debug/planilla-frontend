import { Component } from '@angular/core';
import { Sidebar } from '../sidebar/sidebar';
import { Navbar } from '../navbar/navbar';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-layout',
  imports: [Sidebar,Navbar,RouterModule],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {}
