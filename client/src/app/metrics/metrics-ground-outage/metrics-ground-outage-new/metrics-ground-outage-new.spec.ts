import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetricsGroundOutageNew } from './metrics-ground-outage-new';

describe('MetricsGroundOutageNew', () => {
  let component: MetricsGroundOutageNew;
  let fixture: ComponentFixture<MetricsGroundOutageNew>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetricsGroundOutageNew],
    }).compileComponents();

    fixture = TestBed.createComponent(MetricsGroundOutageNew);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
