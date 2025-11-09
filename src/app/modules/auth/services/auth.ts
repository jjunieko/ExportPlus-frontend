import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { map, tap, catchError } from 'rxjs/operators';
import { User } from '../../users/models/user';
import { isPlatformBrowser } from '@angular/common';
import { Observable, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = `${environment.apiUrl}/auth`;
  private readonly platformId = inject(PLATFORM_ID);

  constructor(private http: HttpClient) {}

  login(credentials: { email: string; password: string }): Observable<User> {
    return this.http.post<{ message: string; user: User }>(`${this.api}/login`, credentials).pipe(
      map((res) => res.user),
      tap((user) => {
        if (user && isPlatformBrowser(this.platformId)) {
          localStorage.setItem('loggedUser', JSON.stringify(user));
        }
      }),
      catchError((err) => {
        return throwError(() => new Error('Usuário ou senha inválidos.'));
      })
    );
  }

  getLoggedUser(): User | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const data = localStorage.getItem('loggedUser');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return !!localStorage.getItem('loggedUser');
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('loggedUser');
    }
  }
}
