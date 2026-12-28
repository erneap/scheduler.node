import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionReviewDay } from './metrics-mission-review-day';

describe('MetricsMissionReviewDay', () => {
  let component: MetricsMissionReviewDay;
  let fixture: ComponentFixture<MetricsMissionReviewDay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionReviewDay],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionReviewDay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
