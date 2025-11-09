import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../services/user';
import { Address, User } from '../models/user';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrls: ['./user-form.scss'],
})
export class UserFormComponent {
  form;

  constructor(private fb: FormBuilder, private userService: UserService) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(4)]],
      cpf: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      addresses: this.fb.array([]),
    });
  }

  get addresses() {
    return this.form.get('addresses') as FormArray;
  }

  addAddress() {
    this.addresses.push(
      this.fb.group({
        street: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        zip: ['', Validators.required],
      })
    );
  }

  removeAddress(i: number) {
    this.addresses.removeAt(i);
  }

  trackByIndex(index: number) {
    return index;
  }

  save() {
    if (this.form.invalid) return;
    const value = this.form.value;
    const user: User = {
      nome: value.name ?? '',
      cpf: value.cpf ?? '',
      email: value.email ?? '',
      telefone: value.phone ?? '',
      addresses: (value.addresses as Address[]) ?? [],
    };
    this.userService.create(user).subscribe(() => alert('Usuário salvo!'));
  }
}
