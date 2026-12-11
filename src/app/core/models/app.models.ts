export type UserRole = 'Admin' | 'User';
export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Pending' | 'Done';

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
}

export interface User {
  id: number;
  name: string;
  email: string;
  company?: string | null;
  role: UserRole;
  age?: number | null;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface TaskItem {
  id: number;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  dueDate?: string | null;
  status: TaskStatus;
  isDisabled: boolean;
  assigneeId: number;
  assigneeName?: string;
  assigneeEmail?: string;
  assigneeRole?: UserRole;
  createdAt: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string | null;
  assigneeId?: number;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  status?: TaskStatus;
  assigneeId?: number;
}

export interface AdminCreateUserDto {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  age?: number | null;
  company: string | null;
}

export interface TaskAiSummary {
  model: string;
  taskCount: number;
  generatedAt: string;
  overview: string;
  priorityFocus: string[];
  nextStepIdeas: string[];
}
