import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsGroundOutageEdit } from './metrics-ground-outage-edit';

describe('MetricsGroundOutageEdit', () => {
  let component: MetricsGroundOutageEdit;
  let fixture: ComponentFixture<MetricsGroundOutageEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsGroundOutageEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsGroundOutageEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
