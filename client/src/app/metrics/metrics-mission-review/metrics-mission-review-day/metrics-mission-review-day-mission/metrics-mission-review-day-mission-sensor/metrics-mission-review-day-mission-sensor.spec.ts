import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionReviewDayMissionSensor } from './metrics-mission-review-day-mission-sensor';

describe('MetricsMissionReviewDayMissionSensor', () => {
  let component: MetricsMissionReviewDayMissionSensor;
  let fixture: ComponentFixture<MetricsMissionReviewDayMissionSensor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionReviewDayMissionSensor],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionReviewDayMissionSensor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
