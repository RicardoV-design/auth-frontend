import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { UserService } from '../../core/services/user.service';
import { TaskAiSummary, TaskItem, TaskPriority, User } from '../../core/models/app.models';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [NavbarComponent, ReactiveFormsModule, DatePipe],
  templateUrl: './tasks.component.html',
})
export class TasksComponent implements OnInit {
  auth = inject(AuthService);
  private taskService = inject(TaskService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  tasks = signal<TaskItem[]>([]);
  users = signal<User[]>([]);

  // Shared Create / Edit form state
  showForm = signal(false);
  editingTaskId = signal<number | null>(null);
  submitting = signal(false);

  // Feedback banners
  feedbackMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  // AI Summary state
  aiSummary = signal<TaskAiSummary | null>(null);
  summarizing = signal(false);
  refreshing = signal(false);

  // Filters
  searchQuery = signal('');
  statusFilter = signal<'All' | 'Pending' | 'Done'>('All');
  priorityFilter = signal<'All' | TaskPriority>('All');
  userFilter = signal<string>('All');
  stateFilter = signal<'All' | 'Active' | 'Disabled'>('All');

  // Active users for Assign To and All Users dropdowns
  activeUsers = computed(() => this.users().filter((u) => u.isActive));

  // Stats
  totalCount = computed(() => this.tasks().length);
  pendingCount = computed(() => this.tasks().filter((t) => t.status === 'Pending').length);
  doneCount = computed(() => this.tasks().filter((t) => t.status === 'Done').length);
  disabledCount = computed(() => this.tasks().filter((t) => t.isDisabled).length);

  filteredTasks = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.tasks().filter((task) => {
      if (q && !task.title.toLowerCase().includes(q) && !(task.description ?? '').toLowerCase().includes(q)) {
        return false;
      }
      if (this.statusFilter() !== 'All' && task.status !== this.statusFilter()) return false;
      if (this.priorityFilter() !== 'All' && task.priority !== this.priorityFilter()) return false;
      if (this.userFilter() !== 'All' && String(task.assigneeId) !== this.userFilter()) return false;
      if (this.stateFilter() === 'Active' && task.isDisabled) return false;
      if (this.stateFilter() === 'Disabled' && !task.isDisabled) return false;
      return true;
    });
  });

  taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(140)]],
    priority: ['Medium' as TaskPriority, Validators.required],
    dueDate: [''],
    assigneeId: [0],
    description: [''],
  });

  ngOnInit(): void {
    this.taskForm.patchValue({ assigneeId: this.auth.currentUser()?.id ?? 0 });
    this.loadTasks();
    if (this.auth.currentUser()?.role === 'Admin') {
      this.userService.getUsers().subscribe((list) => this.users.set(list));
    }
  }

  loadTasks(): void {
    this.errorMessage.set(null);
    this.taskService.getTasks().subscribe({
      next: (list) => this.tasks.set(list),
      error: (err) => {
        this.errorMessage.set(
          err?.error?.error?.message || err?.error?.message || 'Failed to load tasks.'
        );
      },
    });
  }

  refreshTasks(): void {
    this.refreshing.set(true);
    this.errorMessage.set(null);
    this.feedbackMessage.set(null);

    // Reset form, filters, and AI summary
    this.cancelForm();
    this.taskForm.reset({
      title: '',
      priority: 'Medium',
      dueDate: '',
      assigneeId: this.auth.currentUser()?.id ?? 0,
      description: '',
    });
    this.searchQuery.set('');
    this.statusFilter.set('All');
    this.priorityFilter.set('All');
    this.userFilter.set('All');
    this.stateFilter.set('All');
    this.aiSummary.set(null);

    if (this.auth.currentUser()?.role === 'Admin') {
      this.userService.getUsers().subscribe({
        next: (list) => this.users.set(list),
      });
    }

    this.taskService.getTasks().subscribe({
      next: (list) => {
        this.tasks.set(list);
        this.refreshing.set(false);
        this.showFeedback('Tasks refreshed.');
      },
      error: (err) => {
        this.errorMessage.set(
          err?.error?.error?.message || err?.error?.message || 'Failed to refresh tasks.'
        );
        this.refreshing.set(false);
      },
    });
  }

  openCreateForm(): void {
    if (this.showForm() && this.editingTaskId() === null) {
      this.cancelForm();
      return;
    }

    this.editingTaskId.set(null);
    this.errorMessage.set(null);
    this.taskForm.reset({
      title: '',
      priority: 'Medium',
      dueDate: '',
      assigneeId: this.auth.currentUser()?.id ?? 0,
      description: '',
    });
    this.showForm.set(true);
  }

  startEdit(task: TaskItem): void {
    if (task.isDisabled) return;

    this.editingTaskId.set(task.id);
    this.errorMessage.set(null);
    this.taskForm.reset({
      title: task.title,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      assigneeId: task.assigneeId,
      description: task.description ?? '',
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingTaskId.set(null);
    this.errorMessage.set(null);
  }

  submitForm(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const val = this.taskForm.getRawValue();
    const editId = this.editingTaskId();

    if (editId !== null) {
      this.taskService
        .updateTask(editId, {
          title: val.title.trim(),
          priority: val.priority,
          dueDate: val.dueDate || null,
          assigneeId:
            this.auth.currentUser()?.role === 'Admin'
              ? Number(val.assigneeId) || this.auth.currentUser()?.id
              : undefined,
          description: val.description.trim() || null,
        })
        .subscribe({
          next: (updated) => {
            this.tasks.update((list) => list.map((t) => (t.id === updated.id ? updated : t)));
            this.cancelForm();
            this.submitting.set(false);
            this.showFeedback('Task updated!');
          },
          error: (err) => {
            this.errorMessage.set(
              err?.error?.error?.message || err?.error?.message || 'Failed to update task.'
            );
            this.submitting.set(false);
          },
        });
      return;
    }

    this.taskService
      .createTask({
        title: val.title.trim(),
        priority: val.priority,
        dueDate: val.dueDate || null,
        assigneeId: Number(val.assigneeId) || this.auth.currentUser()?.id,
        description: val.description.trim() || undefined,
      })
      .subscribe({
        next: (created) => {
          this.tasks.update((prev) => [created, ...prev]);
          this.cancelForm();
          this.submitting.set(false);
          this.showFeedback('Task created!');
        },
        error: (err) => {
          this.errorMessage.set(
            err?.error?.error?.message || err?.error?.message || 'Failed to create task.'
          );
          this.submitting.set(false);
        },
      });
  }

  toggleStatus(task: TaskItem): void {
    if (task.isDisabled) return;
    const nextStatus = task.status === 'Done' ? 'Pending' : 'Done';
    this.taskService.updateStatus(task.id, nextStatus).subscribe({
      next: (updated) => {
        this.tasks.update((list) => list.map((t) => (t.id === updated.id ? updated : t)));
        this.showFeedback('Task updated!');
      },
      error: (err) => {
        this.errorMessage.set(
          err?.error?.error?.message || err?.error?.message || 'Failed to update task status.'
        );
      },
    });
  }

  toggleDisabled(task: TaskItem): void {
    const nextDisabled = !task.isDisabled;
    this.taskService.updateState(task.id, nextDisabled).subscribe({
      next: (updated) => {
        this.tasks.update((list) => list.map((t) => (t.id === updated.id ? updated : t)));
        if (nextDisabled && this.editingTaskId() === task.id) {
          this.cancelForm();
        }
        this.showFeedback(
          `Task "${updated.title}" has been ${nextDisabled ? 'disabled' : 'enabled'}.`
        );
      },
      error: (err) => {
        this.errorMessage.set(
          err?.error?.error?.message || err?.error?.message || 'Failed to update task state.'
        );
      },
    });
  }

  summarizeTasks(): void {
    this.summarizing.set(true);
    this.errorMessage.set(null);

    this.taskService.summarizeTasks().subscribe({
      next: (summary) => {
        this.aiSummary.set(summary);
        this.summarizing.set(false);
      },
      error: (err) => {
        this.errorMessage.set(
          err?.error?.error?.message ||
            err?.error?.message ||
            'Unable to generate AI summary right now.'
        );
        this.summarizing.set(false);
      },
    });
  }

  dismissSummary(): void {
    this.aiSummary.set(null);
  }

  getAssigneeName(task: TaskItem): string {
    if (task.assigneeName) return task.assigneeName;
    const match = this.users().find((u) => u.id === task.assigneeId);
    if (match) return match.name;
    if (this.auth.currentUser()?.id === task.assigneeId) return this.auth.currentUser()!.name;
    return `User #${task.assigneeId}`;
  }

  getAssigneeEmail(task: TaskItem): string {
    if (task.assigneeEmail) return task.assigneeEmail;
    const match = this.users().find((u) => u.id === task.assigneeId);
    if (match) return match.email;
    if (this.auth.currentUser()?.id === task.assigneeId) return this.auth.currentUser()!.email;
    return '';
  }

  formatDueDate(date?: string | null): string {
    return date ? date.slice(0, 10) : '—';
  }

  private showFeedback(message: string): void {
    this.errorMessage.set(null);
    this.feedbackMessage.set(message);

  }
}
