import { Injectable } from '@angular/core';
import 'rxjs/add/operator/map';
import { tokenNotExpired } from 'angular2-jwt';
import {  Http, Headers, Response, RequestOptions} from "@angular/http"
import { HttpClient, HttpHeaders} from '@angular/common/http';

@Injectable()
export class AuthService {

  constructor(private http: Http) {}

  login(credentials) {
    //const body = JSON.stringify({
       // grant_type: 'password',
      //  username: 'info@opflowtech.com',
     //   password: 'OpFlow1!'
    //});
    const body = "grant_type=password&username=info@opflowtech.com&password=OpFlow1!";

    //const headers = new HttpHeaders({
    //    'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8'
    //  });
    let headers = new Headers({'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8'});
    let options = new RequestOptions({ headers: headers });
    
    this.http.post('https://opflowservice.azurewebsites.net/Token', body,  options)
      .map(res => res.json())
      .subscribe(
        // We're assuming the response will be an object
        // with the JWT on an id_token key
        data => {
          console.log('hello world');
          console.log(JSON.stringify(data));
          localStorage.setItem('accessToken', data.access_token);
        },

        error => console.log(error)
      );
  }

    loggedIn() {
        return tokenNotExpired();
    }
}