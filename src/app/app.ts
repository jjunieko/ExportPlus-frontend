import { Component, signal, OnInit } from '@angular/core';
import { Router, RouterOutlet, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './modules/auth/services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
})
export class App implements OnInit {
  protected readonly title = signal('ExportPlus');
  loading = signal(false);

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit(): void {
    const isLogged = this.auth.isLoggedIn();
    this.router.navigate([isLogged ? '/users/dashboard' : '/auth/login']);

    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) this.loading.set(true);
      if (event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError)
        this.loading.set(false);
    });
  }
}
