import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsGroundOutageEditEditor } from './metrics-ground-outage-edit-editor';

describe('MetricsGroundOutageEditEditor', () => {
  let component: MetricsGroundOutageEditEditor;
  let fixture: ComponentFixture<MetricsGroundOutageEditEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsGroundOutageEditEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsGroundOutageEditEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
