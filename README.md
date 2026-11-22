# Auth Frontend (Angular)

An authentication application built with Angular, utilizing standalone components, reactive forms, functional route guards, HTTP interceptors, and environment configurations to interface with a Node.js backend REST API.

---

## Project Overview

This project serves as a frontend authentication client. It handles key user authentication flows such as login, registration, email verification, password resetting, and route protection for private application pages like the dashboard.

---

## Features List

- **Authentication Flows:** Login, Registration, Logout, Email Verification, Forgot Password, and Reset Password.
- **Protected Routing:** Restricted view access using functional route guards (`authGuard` and `guestGuard`).
- **HTTP Interceptors:** Automatic Bearer token header attachment (`auth.interceptor`) and centralized HTTP failure handling (`error.interceptor`).
- **Modern Architecture:** Standalone components without `AppModule` overhead, utilizing route-level lazy loading (`loadComponent`).
- **Reactive Forms:** Built-in validation rules (email format, minimum password length) with real-time error handling.
- **Environment Management:** Multi-environment URL configurations (`environment.ts` and `environment.prod.ts`).

---

## Setup & Installation Instructions

### Prerequisites
- Node.js (v18+ recommended)
- Angular CLI installed globally (`npm install -g @angular/cli`)

### Installation Steps

1. **Clone or Navigate to Project:**
   ```bash
   cd "C:Users\Ricardo V\OneDrive\Desktop\auth-frontend"
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Verify Environment Configurations:**
   Ensure your API base URL is set correctly in `src/environments/environment.ts`:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:3000/api',
     frontendUrl: 'http://localhost:4200',
   };
   ```

4. **Start the Development Server:**
   ```bash
   ng serve
   ```
   Navigate to `http://localhost:4200/` in your browser.

5. **Connecting to Backend:**
   Ensure your Node.js backend server is running concurrently (typically on `http://localhost:3000`).

---

## Reflection & Technical Q&A

### 1. What are the three main modern Angular features you used in this project? How do they improve the developer experience?
- The Standalone Components (with route-level lazy loading), the inject() function, and Functional Route Guards & HTTP Interceptors wherein each designed to cut down legacy boilerplate and make code easier to read, test, and maintain.

### 2. Explain the difference between Signals and RxJS. When would you use each?
- Angular Signals are designed for managing synchronous UI and app state while RxJS are for coordinating async operations and event streams. In addition, Signals used for modeling state that template or other parts of the app need to read synchronously and RxJS whenever time, concurrency, or async event coordination matters.

### 3. Why is it important to have both an auth interceptor and an error interceptor?
- Splitting HTTP handling into both an auth interceptor and an error interceptor follows the Single Responsibility Principle. Auth interceptor focuses on preparing outgoing requests and error interceptor is for recovering from incoming failures that keeps networking layer clean, predictable, and easy to maintain.

### 4. How do route guards improve security and user experience?
- Route guards intercept navigation before a route activates or loads, acting as checkpoints that decide whether a user should proceed, be blocked, or be redirected elsewhere.

### 5. What is lazy loading and why is it important for performance?
- Lazy loading is an optimization technique that defers downloading and executing parts of an application until the user actually navigates to or needs them, rather than shipping the entire app upfront in a single bundle.

### 6. Explain the "single source of truth" principle in the context of your AuthService.
- Single Source of Truth (SSOT) principle means that every piece of application state has one authoritative owner responsible for storing, updating, and exposing it.

### 7. What challenges did you face when connecting the Angular frontend to the Node.js backend? How did you solve them?
- Oh, I got an issue on my frontend related to first on @angular/animations wherein it was not used so have removed it under src/app/app.config.ts (provideAnimations()), second is on provideZoneChangeDetection since appConfig uses it, it must be loaded before Angular bootstraps which have added import 'zone.js'; under src/main.ts and when all fixed, just located the folders of my backend and frontend running it together.

### 8. If you had to add a new feature (e.g., user profile editing), how would you approach it using the patterns you learned?
- To add a new feature following established project patterns:

1. **Create Feature Directory:**
   ```bash
   ng g c features/profile --type=component
   ```

2. **Add Service Methods:**
   Extend `AuthService` (or create `ProfileService`) using `environment.apiUrl` to handle the `PUT /api/profile` HTTP request.

3. **Build the Standalone Component:**
   - Set `standalone: true`.
   - Inject dependencies (`FormBuilder`, `AuthService`, `Router`) via `inject()`.
   - Build reactive forms with validation rules matching the backend.
   - Expose Signal-based state (`isLoading`, `error`) to the template.

4. **Register the Lazy-Loaded Route in `app.routes.ts`:**
   ```typescript
   {
     path: 'profile',
     canActivate: [authGuard],
     loadComponent: () =>
       import('./features/profile/profile.component')
         .then(m => m.ProfileComponent)
   }
   ```

5. **Leverage Core Services:**
   The new route automatically uses `auth.interceptor.ts` for token injection and `error.interceptor.ts` for error handling without additional setup.

### 9. What security considerations did you implement in the frontend (token storage, XSS prevention, etc.)?
- It combines Angular's built-in browser defenses with centralized token handling, route guards, HTTP interceptors, strict input validation, and environment separation to protect authentication flows on the client side.

### 10. How does this Angular frontend demonstrate the "Integrative Programming" concepts from this course?
- Actually, from the subject "Integrative Programming", it's integration of systems so for this it's on frontend and backend for now. That itself demonstrates what the subject is really for.