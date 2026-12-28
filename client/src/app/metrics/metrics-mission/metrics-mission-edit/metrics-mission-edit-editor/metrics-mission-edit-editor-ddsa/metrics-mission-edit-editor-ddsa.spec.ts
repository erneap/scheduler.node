import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEditEditorDdsa } from './metrics-mission-edit-editor-ddsa';

describe('MetricsMissionEditEditorDdsa', () => {
  let component: MetricsMissionEditEditorDdsa;
  let fixture: ComponentFixture<MetricsMissionEditEditorDdsa>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEditEditorDdsa],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEditEditorDdsa);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
