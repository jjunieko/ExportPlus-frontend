import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../users/services/user';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
})
export class Register {
  user = {
    nome: '',
    cpf: '',
    email: '',
    telefone: '',
    password: '',
    addresses: [
      {
        street: '',
        numero: '',
        complemento: '',
        bairro: '',
        city: '',
        state: '',
        zip: '',
      },
    ],
  };

  isSubmitting = false;
  message = '';

  constructor(private userService: UserService, private router: Router) {}
  private validateCPF(cpf: string): boolean {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) soma += parseInt(cpf[i]) * (10 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf[9])) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) soma += parseInt(cpf[i]) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(cpf[10]);
  }

  private hasDuplicateAddresses(): boolean {
    const list = this.user.addresses.map(
      (a) =>
        `${a.street.trim().toLowerCase()}-${a.numero.trim()}-${a.city
          .trim()
          .toLowerCase()}-${a.zip}`
    );
    return new Set(list).size !== list.length;
  }

  addAddress(): void {
    this.user.addresses.push({
      street: '',
      numero: '',
      complemento: '',
      bairro: '',
      city: '',
      state: '',
      zip: '',
    });
  }

  removeAddress(index: number): void {
    if (this.user.addresses.length > 1) {
      this.user.addresses.splice(index, 1);
    }
  }

  onCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.user.cpf = input.value.replace(/\D/g, '');
  }

  onZipInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    this.user.addresses[index].zip = input.value.replace(/\D/g, '');
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '');
    this.user.telefone = digits;
  }

  private formatPhone(digits: string): string {
    if (digits.length === 11) {
      return `(${digits.slice(0, 2)})${digits.slice(2, 7)}-${digits.slice(7)}`;
    }
    if (digits.length === 10) {
      return `(${digits.slice(0, 2)})${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return digits;
  }

  onSubmit(form: NgForm): void {
    if (!this.user.nome || this.user.nome.trim().length < 4) {
      this.message = 'Nome deve ter pelo menos 4 letras.';
      return;
    }

    if (!this.validateCPF(this.user.cpf)) {
      this.message = 'CPF inválido.';
      return;
    }

    if (!this.user.email || !/\S+@\S+\.\S+/.test(this.user.email)) {
      this.message = 'E-mail inválido.';
      return;
    }

    const phoneDigits = this.user.telefone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      this.message = 'Telefone deve conter 10 ou 11 números.';
      return;
    }

    const senhaRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!senhaRegex.test(this.user.password ?? '')) {
      this.message =
        'Senha deve conter maiúscula, minúscula, símbolo e ter no mínimo 8 caracteres.';
      return;
    }

    if (!this.user.addresses.length) {
      this.message = 'Adicione pelo menos um endereço.';
      return;
    }

    for (const addr of this.user.addresses) {
      if (
        !addr.street ||
        !addr.numero ||
        !addr.bairro ||
        !addr.city ||
        !addr.state ||
        !/^\d{8}$/.test(addr.zip)
      ) {
        this.message =
          'Preencha todos os campos de endereço (logradouro, número, bairro, cidade, estado e CEP).';
        return;
      }
    }

    if (this.hasDuplicateAddresses()) {
      this.message = 'Existem endereços duplicados.';
      return;
    }

    const payload: any = {
      nome: this.user.nome.trim(),
      cpf: this.user.cpf.trim(),
      email: this.user.email.trim(),
      telefone: this.formatPhone(phoneDigits),
      senha: String(this.user.password).trim(),
      enderecos: this.user.addresses.map((a) => ({
        cep: a.zip,
        logradouro: a.street,
        numero: a.numero,
        complemento: a.complemento || '',
        bairro: a.bairro,
        cidade: a.city,
        estado: a.state,
      })),
    };

    this.isSubmitting = true;
    this.message = '';

    this.userService.create(payload).subscribe({
      next: () => {
        this.message = 'Usuário cadastrado com sucesso!';
        this.isSubmitting = false;
        setTimeout(() => this.router.navigate(['/auth/login']), 1500);
      },
      error: (err) => {
        this.message =
          'Erro ao registrar: ' + (err.error?.message ?? err.message);
        this.isSubmitting = false;
      },
    });
  }
}
