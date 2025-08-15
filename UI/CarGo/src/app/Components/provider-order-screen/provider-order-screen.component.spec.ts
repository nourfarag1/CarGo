import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderOrderScreenComponent } from './provider-order-screen.component';

describe('ProviderOrderScreenComponent', () => {
  let component: ProviderOrderScreenComponent;
  let fixture: ComponentFixture<ProviderOrderScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProviderOrderScreenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProviderOrderScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
