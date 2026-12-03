import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminCreateUserDto, ApiResponse, User, UserRole } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/users`;

  getUsers(): Observable<User[]> {
    return this.http
      .get<ApiResponse<User[]> | User[]>(this.apiUrl)
      .pipe(map((res) => (Array.isArray(res) ? res : res.data)));
  }

  createUser(payload: AdminCreateUserDto): Observable<User> {
    return this.http
      .post<ApiResponse<User> | User>(this.apiUrl, payload)
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }

  updateRole(userId: number, role: UserRole): Observable<User> {
    return this.http
      .patch<ApiResponse<User> | User>(`${this.apiUrl}/${userId}/role`, { role })
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }

  updateStatus(userId: number, isActive: boolean): Observable<User> {
    return this.http
      .patch<ApiResponse<User> | User>(`${this.apiUrl}/${userId}/status`, { isActive })
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }
}
