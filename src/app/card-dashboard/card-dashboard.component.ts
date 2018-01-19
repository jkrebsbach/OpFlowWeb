import { Component, OnInit } from '@angular/core';
import {HttpModule, Http} from "@angular/http";
import 'rxjs/Rx';

@Component({
  selector: 'app-card-dashboard',
  templateUrl: './card-dashboard.component.html',
  styleUrls: ['./card-dashboard.component.css']
})
export class CardDashboardComponent implements OnInit {
  selectedLocation = 'option2';
  selectedProcedure = 'option2';
  selectedSurgeon = 'option2';
  data: getJson;

  droppedSupplies: any[] = [];
  droppedEquipment: any[] = [];
  Supplies = [
    {name: "Basin", Open: "4", Hold: "3", Cost: "32.32"},
    {name: "Gauze", Open: "4", Hold: "0", Cost: "87.43"},
    {name: "Gauze", Open: "8", Hold: "0", Cost: "170.34"}];
  Equipment = [
    {name: "Injector", Open: "1", Hold: "0", Cost: "32.32"},
    {name: "C Arm", Open: "1", Hold: "0", Cost: "87.43"}];
  
    
onSupplyDrop(event) {
  // Get the dropped data here
  this.droppedSupplies.push(event.dragData);
  this.removeSupply(event.dragData, this.Supplies);
}

onEquipmentDrop(event) {
  // Get the dropped data here
  this.droppedEquipment.push(event.dragData);
  this.removeEquipment(event.dragData, this.Equipment);
}



  constructor(private http: Http) { }

  ngOnInit() {
    this.http.get("https://jsonplaceholder.typicode.com/posts").subscribe(
      (result) =>{
      this.data = result.json();
      }
    )
  }
  removeSupply(item: any, list: Array<any>) {
    let index = list.map(function (e) {
      return e.name
    }).indexOf(item.name);
    list.splice(index, 1);
  }

  removeDroppedSupply(index: number) {
    this.droppedSupplies.splice(index, 1);
  }

  returnSupply(index: number) {
    this.Supplies.push(this.droppedSupplies[index]);
    this.droppedSupplies.splice(index, 1);
  }

  removeEquipment(item: any, list: Array<any>) {
    let index = list.map(function (e) {
      return e.name
    }).indexOf(item.name);
    list.splice(index, 1);
  }

  removeDroppedEquipment(index: number) {
    this.droppedEquipment.splice(index, 1);
  }

  returnEquipment(index: number) {
    this.Equipment.push(this.droppedEquipment[index]);
    this.droppedEquipment.splice(index, 1);
  }
}

export class getJson {
  constructor(public userId: number, public id: string, public title: string, public body: string){}
}
