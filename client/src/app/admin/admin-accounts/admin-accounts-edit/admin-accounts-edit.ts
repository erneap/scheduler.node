import { Component, computed } from '@angular/core';
import { AdminAccountsEditEditor } from './admin-accounts-edit-editor/admin-accounts-edit-editor';
import { AdminService } from '../../../services/admin-service';


@Component({
  selector: 'app-admin-accounts-edit',
  imports: [
    AdminAccountsEditEditor
  ],
  templateUrl: './admin-accounts-edit.html',
  styleUrl: './admin-accounts-edit.scss',
})
export class AdminAccountsEdit {
  user = computed(() => this.adminService.selectedUser())

  constructor(
    private adminService: AdminService
  ) {}
}
