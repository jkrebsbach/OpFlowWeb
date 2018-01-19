import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatStepperModule } from '@angular/material/stepper';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import {MatSelectModule} from '@angular/material/select';
import {MatTabsModule} from '@angular/material/tabs';
import { FullCalendarModule } from 'ng-fullcalendar';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './/app-routing.module';
import { LoginComponent } from './login/login.component';
import { MenubarComponent } from './menubar/menubar.component';
import { BrowserAnimationFactory } from '@angular/platform-browser/animations/src/animation_builder';
import { ToolbarComponent } from './toolbar/toolbar.component';
import { TextboxComponent } from './textbox/textbox.component';
import { ProgresschipComponent } from './progresschip/progresschip.component';
import { PatientInfoComponent } from './patient-info/patient-info.component';
import { CardDashboardComponent } from './card-dashboard/card-dashboard.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UserloginComponent } from './userlogin/userlogin.component';
import { SecureStuffComponent } from './secure-stuff/secure-stuff.component';
import { SchedulerComponent } from './scheduler/scheduler.component';
import { FlowComponent } from './flow/flow.component';
import { BasicDragDropComponent} from './basic-drag-drop/basic-drag-drop.component';
import { CountdownComponent } from './countdown/countdown.component';
import { AuthGuard } from './services/auth-guard.service';
import { AuthHttp, AuthConfig, AUTH_PROVIDERS, provideAuth } from 'angular2-jwt';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { TabNavComponent } from './tab-nav/tab-nav.component';
import { EventService } from './scheduler/event.service';
import { NgDragDropModule } from 'ng-drag-drop';



@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    MenubarComponent,
    ToolbarComponent,
    TextboxComponent,
    ProgresschipComponent,
    PatientInfoComponent,
    DashboardComponent,
    UserloginComponent,
    CardDashboardComponent,
    SecureStuffComponent,
    FlowComponent,
    SchedulerComponent,
    BasicDragDropComponent,
    CountdownComponent,
    TabNavComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    MatMenuModule,
    MatIconModule,
    BrowserAnimationsModule,
    MatToolbarModule,
    MatButtonModule,
    MatFormFieldModule,
    MatChipsModule,
    HttpClientModule,
    MatInputModule,
    ReactiveFormsModule,
    FormsModule,
    HttpModule,
    MatSelectModule,
    MatTabsModule,
    FullCalendarModule,
    NgDragDropModule.forRoot()
  ],
  exports: [
    BrowserAnimationsModule,
    MatMenuModule,
    AppRoutingModule,
    MatIconModule,
    MatToolbarModule,
    MatButtonModule,
    MatFormFieldModule,
    MatChipsModule,
    MatInputModule,
    ReactiveFormsModule,
    FormsModule,
    MatTabsModule
  ],
  providers: [ 
    HttpClientModule,       
    AuthHttp,
    provideAuth({
        headerName: 'Authorization',
        headerPrefix: 'bearer',
        tokenName: 'token',
        tokenGetter: (() => localStorage.getItem('accessToken')),
        globalHeaders: [{ 'Content-Type':'application/x-www-form-urlencoded; charset=utf-8' }],
        noJwtError: true
    }),
    EventService
],
  bootstrap: [AppComponent]
})
export class AppModule { }
