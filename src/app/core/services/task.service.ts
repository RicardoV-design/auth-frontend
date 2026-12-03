import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, CreateTaskDto, UpdateTaskDto, TaskItem, TaskStatus, TaskAiSummary } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/tasks`;

  getTasks(): Observable<TaskItem[]> {
    return this.http
      .get<ApiResponse<TaskItem[]> | TaskItem[]>(this.apiUrl)
      .pipe(map((res) => (Array.isArray(res) ? res : res.data)));
  }

  createTask(payload: CreateTaskDto): Observable<TaskItem> {
    return this.http
      .post<ApiResponse<TaskItem> | TaskItem>(this.apiUrl, payload)
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }

  updateTask(taskId: number, payload: UpdateTaskDto): Observable<TaskItem> {
    return this.http
      .patch<ApiResponse<TaskItem> | TaskItem>(`${this.apiUrl}/${taskId}`, payload)
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }

  updateStatus(taskId: number, status: TaskStatus): Observable<TaskItem> {
    return this.http
      .patch<ApiResponse<TaskItem> | TaskItem>(`${this.apiUrl}/${taskId}`, { status })
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }

  updateState(taskId: number, isDisabled: boolean): Observable<TaskItem> {
    return this.http
      .patch<ApiResponse<TaskItem> | TaskItem>(`${this.apiUrl}/${taskId}/state`, { isDisabled })
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }

  summarizeTasks(): Observable<TaskAiSummary> {
    return this.http
      .post<ApiResponse<TaskAiSummary> | TaskAiSummary>(`${this.apiUrl}/summarize`, {})
      .pipe(map((res) => ('data' in res ? res.data : res)));
  }

}
