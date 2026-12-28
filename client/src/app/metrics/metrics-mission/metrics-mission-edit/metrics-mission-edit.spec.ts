import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEdit } from './metrics-mission-edit';

describe('MetricsMissionEdit', () => {
  let component: MetricsMissionEdit;
  let fixture: ComponentFixture<MetricsMissionEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
