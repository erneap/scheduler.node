import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminAccountsNew } from './admin-accounts-new';

describe('AdminAccountsNew', () => {
  let component: AdminAccountsNew;
  let fixture: ComponentFixture<AdminAccountsNew>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAccountsNew],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAccountsNew);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
