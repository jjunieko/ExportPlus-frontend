import { Routes } from '@angular/router';
import { Login } from './modules/auth/login/login';
import { Dashboard } from './modules/users/dashboard/dashboard';
import { loginGuard } from './modules/core/guards/login.guard';
import { authGuard } from './modules/core/guards/auth.guard';
import { Contact } from './modules/contact/contact';
import { Register } from './modules/auth/register/register';


export const routes: Routes = [
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: 'auth/login', component: Login, canActivate: [loginGuard] },
  { path: 'auth/register', component: Register },
  { path: 'users/dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'users/contact', component: Contact, canActivate: [authGuard] },
  { path: '**', redirectTo: 'auth/login' },
];
