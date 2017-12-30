import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgresschipComponent } from './progresschip.component';

describe('ProgresschipComponent', () => {
  let component: ProgresschipComponent;
  let fixture: ComponentFixture<ProgresschipComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProgresschipComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgresschipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
