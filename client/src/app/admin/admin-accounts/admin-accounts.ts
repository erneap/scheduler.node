import { Component, signal } from '@angular/core';
import { Permission, User } from 'scheduler-models/users';
import { AuthService } from '../../services/auth-service';
import { Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AdminService } from '../../services/admin-service';
import { HttpErrorResponse } from '@angular/common/http';
import { form } from '@angular/forms/signals';
import { AdminAccountsList } from './admin-accounts-list/admin-accounts-list';

interface PasswordData {
  password1: string;
  password2: string;
}

@Component({
  selector: 'app-admin-accounts',
  imports: [
    AdminAccountsList,
    RouterOutlet
  ],
  templateUrl: './admin-accounts.html',
  styleUrl: './admin-accounts.scss',
})
export class AdminAccounts {
  passwordModel = signal<PasswordData>({
    password1: '',
    password2: '',
  });
  passwordForm = form(this.passwordModel);
  minimumLengthStyle = signal<string>('background-color: red;');
  minimumLowerStyle = signal<string>('background-color: red;');
  minimumUpperStyle = signal<string>('background-color: red;');
  minimumNumberStyle = signal<string>('background-color: red;');
  minimumSpecialStyle = signal<string>('background-color: red;');
  mustMatchStyle = signal<string>('background-color: red;');
  passwordValid = signal<boolean>(false);
  showEdit = signal<boolean>(false);

  constructor(
    private authService: AuthService,
    public adminService: AdminService,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.getAccounts();
    this.adminService.getPermissions().subscribe({
      next: (res) => {
        const list = res.body as Permission[];
        this.adminService.permissions.set(list);
      }, error: (err) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    })
  }

  getAccounts() {
    this.adminService.getAllAccounts().subscribe({
      next: (res) => {
        const list: User[] = [];
        list.push(new User({
          id: 'new',
          lastName: 'NEW',
          firstName: 'Metrics User',
          emailAddress: '',
          badAttempts: 0,
          passwordExpires: new Date()
        }));
        const users = res.body as User[];
        users.forEach(usr => {
          const user = new User(usr);
          list.push(user);
        });
        this.adminService.accounts.set(list);
      }, error: (err) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    });
  }

  selectUser(id: string) {
    this.showEdit.set(false);
    if (id.toLowerCase() === 'new') {
      this.adminService.selectedUser.set(new User({
          id: 'new',
          lastName: 'NEW',
          firstName: 'Metrics User',
          emailAddress: '',
          badAttempts: 0,
          passwordExpires: new Date()
        }));
      this.router.navigate(['/admin/accounts/new']);
    } else {
      this.adminService.accounts().forEach(user => {
        if (user.id === id) {
          this.showEdit.set(true);
          this.adminService.selectedUser.set(user);
        }
      });
      this.router.navigate(['/admin/accounts/edit']);
    }
  }
}
