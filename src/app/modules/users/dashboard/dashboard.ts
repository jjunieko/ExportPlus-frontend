import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/services/auth';
import { User } from '../models/user';
import { Footer } from '../../core/footer/footer';
import { Navbar } from '../../core/navbar/navbar';
import { Contact } from '../../contact/contact';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, Footer, Navbar, Contact],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
})
export class Dashboard implements OnInit {
  user: User | null = null;
  editMode = false;
  mostrarContato = false;
  apiUrl = `${environment.apiUrl}/users`;

  editedUser: Partial<User> = {};

  userFields: { label: string; key: keyof User }[] = [
    { label: 'Nome', key: 'nome' },
    { label: 'Email', key: 'email' },
    { label: 'CPF', key: 'cpf' },
    { label: 'Telefone', key: 'telefone' },
  ];

  constructor(
    private auth: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.user = this.auth.getLoggedUser();
    if (!this.user) {
      this.router.navigate(['/auth/login']);
    } else {
      this.editedUser = { ...this.user };
    }
  }

  toggleEdit(): void {
    this.editMode = !this.editMode;
    this.editedUser = { ...this.user };
  }

  salvar(): void {
    if (!this.user) return;
  
    const cleanedData = JSON.parse(JSON.stringify(this.editedUser));
  
    delete cleanedData.id;
    delete cleanedData.created_at;
    delete cleanedData.updated_at;
  
    if (Array.isArray(cleanedData.enderecos)) {
      cleanedData.enderecos = cleanedData.enderecos.map((e: any) => {
        const { id, usuario_id, ...rest } = e;
        return rest;
      });
    }
    
    this.http.put<User>(`${this.apiUrl}/${this.user.id}`, cleanedData).subscribe({
      next: (updated) => {
        alert('Dados atualizados com sucesso!');
        this.user = updated;
        localStorage.setItem('loggedUser', JSON.stringify(updated));
        this.editMode = false;
      },
      error: (err) => {
        console.error('Erro no PUT:', err);
        const msg = Array.isArray(err.error?.message)
          ? err.error.message.join(', ')
          : err.message;-
        alert(`Erro ao atualizar: ${msg}`);
      },
    });
  }

  cancelar(): void {
    this.editMode = false;
    this.editedUser = { ...this.user };
  }

  getPattern(field: keyof User): string | null {
    switch (field) {
      case 'email':
        return '^[\\w-.]+@([\\w-]+\\.)+[\\w-]{2,4}$';
      case 'telefone':
        return '^\\(\\d{2}\\)\\d{4,5}-\\d{4}$';
      case 'nome':
        return '^[A-Za-zÀ-ú\\s]{4,}$';
      default:
        return null;
    }
  }
  
  isRequired(field: keyof User): boolean {
    return ['nome', 'email', 'telefone'].includes(field as string);
  }
  
  getErrorMessage(field: keyof User): string {
    switch (field) {
      case 'email':
        return 'Email inválido. Exemplo: usuario@dominio.com';
      case 'telefone':
        return 'Telefone inválido. Use o formato (11)99999-9999';
      case 'nome':
        return 'Nome deve conter ao menos 4 letras e apenas caracteres alfabéticos';
      default:
        return 'Campo obrigatório ou inválido.';
    }
  }
  

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  toggleContato(show: boolean): void {
    this.mostrarContato = show;
  }
}
