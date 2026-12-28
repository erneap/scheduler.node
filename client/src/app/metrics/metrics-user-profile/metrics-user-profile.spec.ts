import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsUserProfile } from './metrics-user-profile';

describe('MetricsUserProfile', () => {
  let component: MetricsUserProfile;
  let fixture: ComponentFixture<MetricsUserProfile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsUserProfile],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsUserProfile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
