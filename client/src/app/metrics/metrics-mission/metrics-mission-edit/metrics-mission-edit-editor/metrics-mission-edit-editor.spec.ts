import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEditEditor } from './metrics-mission-edit-editor';

describe('MetricsMissionEditEditor', () => {
  let component: MetricsMissionEditEditor;
  let fixture: ComponentFixture<MetricsMissionEditEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEditEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEditEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
