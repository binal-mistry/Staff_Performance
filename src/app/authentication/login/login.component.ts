import { Component, OnInit } from '@angular/core';
import { process } from '@progress/kendo-data-query';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  loginForm: FormGroup;
  constructor(private fb: FormBuilder,
    private router: Router) { 
  }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      mobile: ['', [Validators.required]],
      password: ['', Validators.required],
    });
  }

  get mobile() {
    return this.loginForm.get('mobile');
  }

  get password() {
    return this.loginForm.get('password');
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      console.log('Form Submitted', this.loginForm.value);
      // Perform the login action
      this.router.navigate([`/controller/order-detail`]);
    }
  }

  passwordVisible = false;

togglePasswordVisibility(): void {
  this.passwordVisible = !this.passwordVisible;
}

}
