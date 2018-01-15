import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { tokenNotExpired } from 'angular2-jwt';

interface Credentials {
  grant_type: "password",
  username: string,
  password: string
}

@Component({
  selector: 'app-userlogin',
  templateUrl: './userlogin.component.html',
  styleUrls: ['./userlogin.component.css'],
  template: `
  <form #f="ngForm" (ngSubmit)="onLogin(f.value)" *ngIf="!auth.loggedIn()">
    <input type="text" placeholder="username" ngControl="username">
    <input type="password" placeholder="password" ngControl="password">
    <button type="submit">Submit</button> 
  </form>
`
})
export class UserloginComponent implements OnInit {
  
  credentials: Credentials;

  constructor(private auth: AuthService) {}

  onLogin(credentials) {
    credentials.grant_type = "password";
    credentials.username = "info@opflowtech.com";
    credentials.password = "OpFlow1!";
    console.log('Data: ' + JSON.stringify(credentials));
    this.auth.login(credentials);
    
  }
  loggedIn() {
    return tokenNotExpired();
  }

  ngOnInit() {
  }

}
