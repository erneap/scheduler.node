import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionNew } from './metrics-mission-new';

describe('MetricsMissionNew', () => {
  let component: MetricsMissionNew;
  let fixture: ComponentFixture<MetricsMissionNew>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionNew],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionNew);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
