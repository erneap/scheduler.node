import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEditEditorDdsaEditor } from './metrics-mission-edit-editor-ddsa-editor';

describe('MetricsMissionEditEditorDdsaEditor', () => {
  let component: MetricsMissionEditEditorDdsaEditor;
  let fixture: ComponentFixture<MetricsMissionEditEditorDdsaEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEditEditorDdsaEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEditEditorDdsaEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
