import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionReviewDayMission } from './metrics-mission-review-day-mission';

describe('MetricsMissionReviewDayMission', () => {
  let component: MetricsMissionReviewDayMission;
  let fixture: ComponentFixture<MetricsMissionReviewDayMission>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionReviewDayMission],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionReviewDayMission);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
