import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationLine } from './notification-line';

describe('NotificationLine', () => {
  let component: NotificationLine;
  let fixture: ComponentFixture<NotificationLine>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationLine],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationLine);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
