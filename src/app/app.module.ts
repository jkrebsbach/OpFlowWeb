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
    CardDashboardComponent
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
    MatInputModule,
    ReactiveFormsModule,
    HttpModule,
    MatSelectModule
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
    ReactiveFormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
