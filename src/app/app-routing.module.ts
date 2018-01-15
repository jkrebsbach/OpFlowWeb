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
import { AuthGuard } from './services/auth-guard.service';
import { AuthService } from './services/auth.service';
import { UserloginComponent } from './userlogin/userlogin.component';
import { SecureStuffComponent } from './secure-stuff/secure-stuff.component';
import { SchedulerComponent } from './scheduler/scheduler.component';
import { FlowComponent } from './flow/flow.component';
import { TabNavComponent } from './tab-nav/tab-nav.component';

const routes: Routes = [
  { path: '', redirectTo: '/userlogin', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'menubar', component: MenubarComponent},
  { path: 'toolbar', component: ToolbarComponent},
  { path: 'textbox', component: TextboxComponent},
  { path: 'progresschip', component: ProgresschipComponent},
  { path: 'patientinfo', component: PatientInfoComponent},
  { path: 'dashboard', component: DashboardComponent},
  { path: 'carddashboard', component: CardDashboardComponent},
  { path: 'userlogin',  component: DashboardComponent, canActivate: [AuthGuard]},
  { path: 'secretstuff', component: SecureStuffComponent},
  { path: 'loginscreen', component: UserloginComponent},
  { path: 'scheduler', component: SchedulerComponent},
  { path: 'flow', component: FlowComponent},
  { path: 'tab-nav', component: TabNavComponent}
  
];

@NgModule({
  exports: [ RouterModule ],
  imports: [ RouterModule.forRoot(routes) ],
  providers: [
    AuthGuard,
    AuthService
  ]
})

export class AppRoutingModule { }
