import { Component, OnInit } from '@angular/core';
import { AuthHttp, tokenNotExpired } from 'angular2-jwt';
import { AuthService } from '../services/auth.service';
import 'rxjs/add/operator/map';

@Component({
  selector: 'app-secure-stuff',
  templateUrl: './secure-stuff.component.html',
  styleUrls: ['./secure-stuff.component.css'],
  template: `
    <button (click)="getSecureStuff()">Get Secure Stuff!</button>
  `
})
export class SecureStuffComponent implements OnInit {

  stuff: any;

  constructor(private authHttp: AuthHttp) {}

  getSecureStuff() {
    var headers = new Headers();
    headers.append('Content-Type', "application/json");
    var t = localStorage.getItem("accessToken");
    headers.append("Authorization", "Bearer " + t);
    this.authHttp.get('https://opflowservice.azurewebsites.net/api/Surgery/cases/1')
      .map(res => res.json())
      .subscribe(
        data =>  this.stuff = data.stuff,
        error => console.log(error)
      );
  }
  ngOnInit() {
  }

}
