import { Component, OnInit } from '@angular/core';
import {HttpModule, Http} from "@angular/http";
import 'rxjs/Rx';

@Component({
  selector: 'app-textbox',
  templateUrl: './textbox.component.html',
  styleUrls: ['./textbox.component.css']
})
export class TextboxComponent implements OnInit {
  data: getJson;

  constructor(private http: Http) { }

  ngOnInit() {
    this.http.get("https://jsonplaceholder.typicode.com/posts").subscribe(
      (result) =>{
      this.data = result.json();
      }
    )
  }
  dragStart(event) {
    event.dataTransfer.setData("Text", event.target.id);
  }

allowDrop(event) {
    event.preventDefault();
  }

drop(event) {
    event.stopPropagation();
    event.preventDefault();
    var data = event.dataTransfer.getData("Text");
    event.target.appendChild(document.getElementById(data));
  }

}

export class getJson {
  constructor(public userId: number, public id: string, public title: string, public body: string){}
}



