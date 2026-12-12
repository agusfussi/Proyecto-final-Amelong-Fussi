import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthType } from '../interfaces/auth-type';
import { API_URL } from '../api-url';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  router = inject(Router);
  token: string | null = null;
  id: number | undefined = undefined;

  constructor() {
    this.token = localStorage.getItem('token');
    if (this.token) {
      this.id = this.getUserId();
    }
  }

  ////////////////////////////////////////////
  async login(loginData: AuthType) {
    const res = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: { "Content-type": "application/json" },
      body: JSON.stringify(loginData)
    })
    if (res.ok) {
      const obj = await res.json();
      this.token = obj.token;
      localStorage.setItem("token", this.token!);
      this.id = this.getUserId()
      this.router.navigate(["/", this.id])
    }
  }
  getToken() {
    return this.token;
  }
  ////////////////////////////////////////////
  parseJwt(token: string) {
    var base64Url = token.split('.')[1];
    var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  }
  ////////////////////////////////////////////
  getUserId() {
    if (!this.token) return;
    return parseInt(this.parseJwt(this.token).sub);
  }
  ////////////////////////////////////////////
  logout() {
    this.token = null;
    localStorage.removeItem("token")
    this.router.navigate(["/"])
  }
}
