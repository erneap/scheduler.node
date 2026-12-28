import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminAccountsEdit } from './admin-accounts-edit';

describe('AdminAccountsEdit', () => {
  let component: AdminAccountsEdit;
  let fixture: ComponentFixture<AdminAccountsEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAccountsEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAccountsEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
