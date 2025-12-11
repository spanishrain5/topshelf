import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-form',
  imports: [FormsModule, CommonModule],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css'
})
export class LoginForm {

  public isLogin = true;
  public email:string="";
  public password:string="";
  public isError = false;
  public errorMessage = "";

  constructor (private authService:AuthService, private router:Router) {

  }

  public onLogin() {
    if (this.email == "" || this.password == "") {
      this.showError("Please enter email and password.");
    }

    if (this.isLogin){
      this.authService.login(this.email, this.password).subscribe({
        next: (data) => {
          this.hideError();
          this.router.navigate(['/']);
        },
        error: (data) => {
          this.showError("Incorrect email or password.")
        }
      });
    } else {
      this.authService.register(this.email, this.password).subscribe( {
        next: (data) => {
          this.hideError();
          this.router.navigate(['/']);
        }
      });
    }
  }

  public showError(message:string) {
    this.isError = true;
    this.errorMessage = message;
  }

  public hideError() {
    this.isError = false;
    this.errorMessage = "";
  }

  public switchLoginRegister() {
    this.email = "";
    this.password = "";
    this.isLogin = !this.isLogin;
    this.hideError();
  }

}
