import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Footer } from './footer/footer';
import { Navbar } from './navbar/navbar';

@NgModule({
  imports: [CommonModule, Navbar, Footer],
  exports: [Navbar, Footer],
})
export class CoreModule {}

