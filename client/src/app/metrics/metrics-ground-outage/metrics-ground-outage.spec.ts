import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsGroundOutage } from './metrics-ground-outage';

describe('MetricsGroundOutage', () => {
  let component: MetricsGroundOutage;
  let fixture: ComponentFixture<MetricsGroundOutage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsGroundOutage],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsGroundOutage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
