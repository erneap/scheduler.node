import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLogsEntry } from './admin-logs-entry';

describe('AdminLogsEntry', () => {
  let component: AdminLogsEntry;
  let fixture: ComponentFixture<AdminLogsEntry>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLogsEntry],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminLogsEntry);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
