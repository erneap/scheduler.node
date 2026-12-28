import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEditEditorGeointEditor } from './metrics-mission-edit-editor-geoint-editor';

describe('MetricsMissionEditEditorGeointEditor', () => {
  let component: MetricsMissionEditEditorGeointEditor;
  let fixture: ComponentFixture<MetricsMissionEditEditorGeointEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEditEditorGeointEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEditEditorGeointEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
