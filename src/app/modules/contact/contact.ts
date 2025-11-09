import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Footer } from '../core/footer/footer';
import { Navbar } from '../core/navbar/navbar';


@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, Footer, Navbar],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  assunto = '';
  mensagem = '';

  constructor(private router: Router) {}

  enviar(): void {
    if (!this.assunto || !this.mensagem) {
      alert('Por favor, preencha todos os campos antes de enviar.');
      return;
    }
    alert('Mensagem enviada com sucesso!');
    this.assunto = '';
    this.mensagem = '';
  }

  voltar(): void {
    this.router.navigate(['/users/dashboard']);
  }
}