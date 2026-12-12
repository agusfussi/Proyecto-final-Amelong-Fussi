import { inject, Injectable } from '@angular/core';
import { NewUserType, UserType } from '../interfaces/user-type';
import { AuthService } from './auth-service';
import { API_URL } from '../api-url';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  authService = inject(AuthService);
  restaurants: UserType[] = []
  //////////////////////////// Register
  async register(registerData: NewUserType) {
    return await fetch(`${API_URL}/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerData)
    });
  }
  ////////////////////////// Obtener usuarios por id
  async getUserById(id: number | undefined) {
    const res = await fetch(`${API_URL}/users/${id}`, {
      headers: {
        Authorization: "Bearer " + this.authService.token,
      }
    });
    const user = await res.json()
    return user
  }
  ////////////////////////// Obtener los datos completos de mi cuenta
  async getMyAccount(): Promise<UserType | undefined> {
    const res = await fetch(`${API_URL}/users/me`, {
      headers: {
        Authorization: "Bearer " + this.authService.token,
      }
    });
    // El token venció o la cuenta ya no existe
    if (res.status === 401 || res.status === 404) {
      this.authService.logout();
      return undefined;
    }
    return await res.json();
  }
  ////////////////////////// Sumar una visita a la carta
  async registerVisit(id: number) {
    await fetch(`${API_URL}/users/${id}/visits`, {
      method: "POST",
    });
  }
  /////////////////////// obtener restaurentes(usuarios)
  async getUsers() {
    const res = await fetch(`${API_URL}/users`, {
      headers: {
        Authorization: "Bearer " + this.authService.token,
      }
    });
    const users = await res.json()
    this.restaurants = users
    return users
  }
  /////////////////// editar usuario
  async editUser(userData: UserType) {
    const res = await fetch(`${API_URL}/users/me`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json" ,
        "Authorization": "Bearer " + this.authService.token,
      },
      body: JSON.stringify(userData),
    });
    if (!res.ok) return false;
    this.restaurants = this.restaurants.map(restaurant => {
      if (restaurant.id === userData.id) {
        return userData;
      }
      return restaurant;
    });
    return userData;
  }
  ////////////////////////////////////////////
  async deleteUser(id: number) {
    const res = await fetch(`${API_URL}/users/me`, {
      method: "DELETE",
      headers: {
        Authorization: "Bearer " + this.authService.token,
      }
    });
    if (res.ok) {
      this.restaurants = this.restaurants.filter(restaurant => restaurant.id !== id)
      this.authService.logout()
      return true
    } else {
      return false;
    }
  }
}
