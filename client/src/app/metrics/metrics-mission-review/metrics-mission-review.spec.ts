import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionReview } from './metrics-mission-review';

describe('MetricsMissionReview', () => {
  let component: MetricsMissionReview;
  let fixture: ComponentFixture<MetricsMissionReview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionReview],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionReview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
