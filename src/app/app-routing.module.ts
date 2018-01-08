import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { MenubarComponent } from './menubar/menubar.component';
import { ToolbarComponent } from './toolbar/toolbar.component';
import { TextboxComponent } from './textbox/textbox.component';
import { ProgresschipComponent } from './progresschip/progresschip.component';
import { PatientInfoComponent } from './patient-info/patient-info.component';
import { CardDashboardComponent } from './card-dashboard/card-dashboard.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UserloginComponent } from './userlogin/userlogin.component';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'menubar', component: MenubarComponent},
  { path: 'toolbar', component: ToolbarComponent},
  { path: 'textbox', component: TextboxComponent},
  { path: 'progresschip', component: ProgresschipComponent},
  { path: 'patientinfo', component: PatientInfoComponent},
  { path: 'login/dashboard', component: DashboardComponent},
  { path: 'login/userlogin', component: UserloginComponent},
  { path: 'carddashboard', component: CardDashboardComponent}
  
];

@NgModule({
  exports: [ RouterModule ],
  imports: [ RouterModule.forRoot(routes) ]
})

export class AppRoutingModule { }
