import { Component, OnInit } from '@angular/core';
import { process } from '@progress/kendo-data-query';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LoginService } from 'src/app/core/services/login.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  loginForm: FormGroup;
  LoginDetails: any;
  constructor(private fb: FormBuilder,
    private router: Router,
    private loginService: LoginService,
    private toastr: ToastrService
    ) {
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

  async onSubmit() {
    if (this.loginForm.valid) {
      const obj = {
        mob: this.loginForm.get('mobile').value.toString() || null,
        pass: this.loginForm.get('password').value.toString() || null,
      }
      const result: any = await firstValueFrom(this.loginService.Login(obj));
      if (result) {
        this.LoginDetails = JSON.parse(result.Data);
        this.toastr.success('You have successfully logged in!', 'Success');
        this.router.navigate([`/controller/order-detail`]);
      }
    }
  }

  passwordVisible = false;

  togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }

}
