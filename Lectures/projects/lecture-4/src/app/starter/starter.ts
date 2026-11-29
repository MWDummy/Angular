import { Component } from '@angular/core';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  imports: [Header, Sidebar, Footer],
  selector: 'app-starter',
  templateUrl: './starter.html',
})
export class Starter {}
