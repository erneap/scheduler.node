import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEditEditorGeoint } from './metrics-mission-edit-editor-geoint';

describe('MetricsMissionEditEditorGeoint', () => {
  let component: MetricsMissionEditEditorGeoint;
  let fixture: ComponentFixture<MetricsMissionEditEditorGeoint>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEditEditorGeoint],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEditEditorGeoint);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
