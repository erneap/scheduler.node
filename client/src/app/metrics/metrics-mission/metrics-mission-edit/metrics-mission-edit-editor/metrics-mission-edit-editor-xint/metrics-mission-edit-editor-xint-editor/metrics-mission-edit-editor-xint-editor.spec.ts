import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEditEditorXintEditor } from './metrics-mission-edit-editor-xint-editor';

describe('MetricsMissionEditEditorXintEditor', () => {
  let component: MetricsMissionEditEditorXintEditor;
  let fixture: ComponentFixture<MetricsMissionEditEditorXintEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEditEditorXintEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEditEditorXintEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
