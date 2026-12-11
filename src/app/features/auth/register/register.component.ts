import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
   selector: 'app-register',
   standalone: true,
   imports: [CommonModule, ReactiveFormsModule, RouterLink],
   templateUrl: './register.component.html',
   styleUrl: './register.component.css'
})
export class RegisterComponent {
   private fb = inject(FormBuilder);
   private authService = inject(AuthService);
   private router = inject(Router);

   successMessage: string | null = null;
   showPassword = signal(false);
   showConfirmPassword = signal(false);

   registerForm = this.fb.group({
       name: ['', [Validators.required, Validators.minLength(2)]],
       email: ['', [Validators.required, Validators.email]],
       age: [null as number | null, [Validators.min(1), Validators.max(120)]],
    //    phone: ['', [Validators.maxLength(20)]],
       password: ['', [
           Validators.required,
           Validators.minLength(8),
           Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
       ]],
       confirmPassword: ['', Validators.required]
   });

   isLoading = this.authService.isLoading;
   error = this.authService.error;

   onSubmit(): void {
       if (this.registerForm.invalid) {
           this.registerForm.markAllAsTouched();
           return;
       }

       const { name, email, age, password, confirmPassword } = this.registerForm.value; // add phone here if ever

       if (password !== confirmPassword) {
           this.authService['errorSignal'].set('Passwords do not match');
           return;
       }

       const parsedAge =
           age !== null && age !== undefined && String(age).trim() !== ''
               ? Number(age)
               : undefined;

        // const parsedPhone =
        //    phone !== null && phone !== undefined && phone.trim() !== ''
        //        ? phone.trim()
        //        : undefined;
        

       this.authService.register({
           name: name!,
           email: email!,
           password: password!,
           ...(parsedAge !== undefined ? { age: parsedAge } : {}),
        //    ...(parsedPhone !== undefined ? { phone: parsedPhone } : {})
       })

           .subscribe({
               next: (response) => {
                   this.successMessage = response.message;
                   this.registerForm.reset();
               },
               error: (error) => {
                   console.error('Registration failed:', error);
               }
           });
   }

   get f() {
       return this.registerForm.controls;
   }
}
