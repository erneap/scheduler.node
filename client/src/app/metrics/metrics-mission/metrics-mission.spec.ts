import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMission } from './metrics-mission';

describe('MetricsMission', () => {
  let component: MetricsMission;
  let fixture: ComponentFixture<MetricsMission>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMission],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMission);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
