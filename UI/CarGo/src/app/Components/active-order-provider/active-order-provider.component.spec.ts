import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveOrderProviderComponent } from './active-order-provider.component';

describe('ActiveOrderProviderComponent', () => {
  let component: ActiveOrderProviderComponent;
  let fixture: ComponentFixture<ActiveOrderProviderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActiveOrderProviderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiveOrderProviderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
