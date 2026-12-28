import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsMissionEditEditorXint } from './metrics-mission-edit-editor-xint';

describe('MetricsMissionEditEditorXint', () => {
  let component: MetricsMissionEditEditorXint;
  let fixture: ComponentFixture<MetricsMissionEditEditorXint>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsMissionEditEditorXint],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsMissionEditEditorXint);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
