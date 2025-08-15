import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveOrderClientComponent } from './active-order-client.component';

describe('ActiveOrderClientComponent', () => {
  let component: ActiveOrderClientComponent;
  let fixture: ComponentFixture<ActiveOrderClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiveOrderClientComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiveOrderClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
