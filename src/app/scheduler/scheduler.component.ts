import { Component, OnInit, ViewChild } from '@angular/core';
import {HttpModule, Http} from "@angular/http";
import 'rxjs/Rx';
import { CalendarComponent } from 'ng-fullcalendar';
import { Options } from 'fullcalendar';
import { EventService } from './event.service';

@Component({
  selector: 'app-scheduler',
  templateUrl: './scheduler.component.html',
  styleUrls: ['./scheduler.component.css']
})
export class SchedulerComponent implements OnInit {
  title: "Scheduler"
  selectedLocation = 'option2';
  selectedProcedure = 'option2';
  selectedSurgeon = 'option2';
  data: getJson;
  calendarOptions: Options;
  displayEvent: any;
  @ViewChild(CalendarComponent) ucCalendar: CalendarComponent;

  constructor(private http: Http, protected eventService: EventService) { }
  

  ngOnInit() {
    this.http.get("https://jsonplaceholder.typicode.com/posts").subscribe(
      (result) =>{
      this.data = result.json();
      }
    )
    this.eventService.getEvents().subscribe(data2 => {
      this.calendarOptions = {
        editable: true,
        eventLimit: false,
        header: {
          left: 'prev,next today',
          center: 'title',
          right: 'month,agendaWeek,agendaDay,listMonth'
        },
        events: data2
      };
    });
  }

  clickButton(model: any) {
    this.displayEvent = model;
  }
  eventClick(model: any) {
    model = {
      event: {
        id: model.event.id,
        start: model.event.start,
        end: model.event.end,
        title: model.event.title,
        allDay: model.event.allDay
        // other params
      },
      duration: {}
    }
    this.displayEvent = model;
  }
  updateEvent(model: any) {
    model = {
      event: {
        id: model.event.id,
        start: model.event.start,
        end: model.event.end,
        title: model.event.title
        // other params
      },
      duration: {
        _data: model.duration._data
      }
    }
    this.displayEvent = model;
  }

  deleteMe(event) {
    var myList = document.getElementById(event.target.parentNode.id);
    myList.remove();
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

