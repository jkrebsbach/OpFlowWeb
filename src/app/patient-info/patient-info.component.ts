import { Component, OnInit } from '@angular/core';
import {HttpModule} from "@angular/http";
import { Http, Headers, RequestOptions, Response } from '@angular/http';
import 'rxjs/Rx';

@Component({
  selector: 'app-patient-info',
  templateUrl: './patient-info.component.html',
  styleUrls: ['./patient-info.component.css']
})
export class PatientInfoComponent implements OnInit {
  data: any;

  constructor(private http: Http) { }

  ngOnInit() {
    let headers = new Headers({ 'Authorization': 'Bearer ' + localStorage.getItem('accessToken') });
    let options = new RequestOptions({ headers: headers });

    // get users from api
    this.http.get('https://opflowservice.azurewebsites.net/api/Patient?patientId=1', options).subscribe(
      (result) =>{ this.data = result.json();
        this.data = Array.of(this.data);
      } 
    )
    //this.http.get("https://jsonplaceholder.typicode.com/posts").subscribe(
    //  (result) =>{
    //  this.data = result.json();
    //  }
    //)
  }
}

export class getJson {
  constructor(public userId: number, public id: string, public title: string, public body: string){}
}
