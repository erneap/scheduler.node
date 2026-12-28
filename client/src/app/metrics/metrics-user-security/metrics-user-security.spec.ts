import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsUserSecurity } from './metrics-user-security';

describe('MetricsUserSecurity', () => {
  let component: MetricsUserSecurity;
  let fixture: ComponentFixture<MetricsUserSecurity>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsUserSecurity],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsUserSecurity);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
