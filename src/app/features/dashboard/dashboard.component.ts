import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { ApiResponse, User } from '../../core/models/app.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NavbarComponent, RouterLink, DatePipe],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  auth = inject(AuthService);
  private http = inject(HttpClient);

  verifying = signal(false);
  sessionMessage = signal<string | null>(null);
  sessionError = signal(false);

  verifySession(): void {
    this.verifying.set(true);
    this.sessionMessage.set(null);
    this.sessionError.set(false);

    this.http
      .get<ApiResponse<User> | User>(`${environment.apiUrl}/auth/me`)
      .subscribe({
        next: (res) => {
          const user = 'data' in res ? res.data : res;
          this.auth.setCurrentUser(user);
          this.sessionMessage.set('Session verified with /api/auth/me');
          this.verifying.set(false);
        },
        error: () => {
          this.sessionError.set(true);
          this.sessionMessage.set('Session verification failed. Please log in again.');
          this.verifying.set(false);
        },
      });
  }
}
