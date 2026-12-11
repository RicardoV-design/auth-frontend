import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { User, UserRole } from '../../core/models/app.models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [NavbarComponent, ReactiveFormsModule, DatePipe],
  templateUrl: './users.component.html',
})
export class UsersComponent implements OnInit {
  auth = inject(AuthService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  users = signal<User[]>([]);
  showCreateForm = signal(false);
  submitting = signal(false);
  formError = signal<string | null>(null);
  searchQuery = signal('');
  activeTab = signal<'All' | 'Admins' | 'Users' | 'Disabled'>('All');
  refreshing = signal(false);

  totalCount = computed(() => this.users().length);
  adminCount = computed(() => this.users().filter((u) => u.role === 'Admin').length);
  disabledCount = computed(() => this.users().filter((u) => !u.isActive).length);

  filteredUsers = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.users().filter((u) => {
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      if (this.activeTab() === 'Admins' && u.role !== 'Admin') return false;
      if (this.activeTab() === 'Users' && u.role !== 'User') return false;
      if (this.activeTab() === 'Disabled' && u.isActive) return false;
      return true;
    });
  });

  userForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/)]],
    role: ['User' as UserRole, Validators.required],
    age: [null as number | null],
    company: ['', [Validators.maxLength(100)]],
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe((list) => this.users.set(list));
      this.userService.getUsers().subscribe({
      next: (list) => this.users.set(list),
      error: (err) => {
        const msg = err?.error?.error?.message || err?.error?.message || `Failed to load users (${err.status})`;
        console.error('GET /users failed:', err);
        this.formError.set(msg);
      },
    });
   }

   refreshUsers(): void {
    this.refreshing.set(true);
    this.formError.set(null);

    // Reset Create User form and filters
    this.showCreateForm.set(false);
    this.userForm.reset({
      name: '',
      email: '',
      password: '',
      role: 'User',
      age: null,
      company: '',
    });
    this.searchQuery.set('');
    this.activeTab.set('All');

    this.userService.getUsers().subscribe({
      next: (list) => {
        this.users.set(list);
        this.refreshing.set(false);
      },
      error: (err) => {
        const msg = err?.error?.error?.message || err?.error?.message || `Failed to refresh users (${err.status})`;
        console.error('GET /users refresh failed:', err);
        this.formError.set(msg);
        this.refreshing.set(false);
      },
    });
  }

  toggleForm(): void {
    this.showCreateForm.update((v) => !v);
    this.formError.set(null);
    if (this.showCreateForm()) {
      this.userForm.reset({ name: '', email: '', password: '', role: 'User', age: null, company: '' }); // add phone ''
    }
  }

  createUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      this.formError.set('Please complete all required fields (password: min 8 chars with letter + number).');
      return;
    }

    this.submitting.set(true);
    this.formError.set(null);
    const val = this.userForm.getRawValue();

    this.userService
      .createUser({
        name: val.name.trim(),
        email: val.email.trim(),
        password: val.password,
        role: val.role,
        age: val.age ? Number(val.age) : null,
        company: val.company.trim() || null,
      })
      .subscribe({
        next: (created) => {
          this.users.update((list) => [...list, created]);
          this.showCreateForm.set(false);
          this.submitting.set(false);
        },
        error: (err) => {
          const msg = err?.error?.error?.message || err?.error?.message || `Failed to create user (${err.status})`;
          console.error('POST /users failed:', err);
          this.formError.set(msg);
           this.submitting.set(false);
         },
      });
  }

  onRoleChange(user: User, role: UserRole): void {
    this.userService.updateRole(user.id, role).subscribe((updated) => {
      this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
    });
  }

  toggleUserActive(user: User): void {
    this.userService.updateStatus(user.id, !user.isActive).subscribe((updated) => {
      this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
    });
  }

  isSelf(user: User): boolean {
    return this.auth.currentUser()?.id === user.id;
  }
}
