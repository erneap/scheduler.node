import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminAccountsEditEditor } from './admin-accounts-edit-editor';

describe('AdminAccountsEditEditor', () => {
  let component: AdminAccountsEditEditor;
  let fixture: ComponentFixture<AdminAccountsEditEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAccountsEditEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAccountsEditEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
