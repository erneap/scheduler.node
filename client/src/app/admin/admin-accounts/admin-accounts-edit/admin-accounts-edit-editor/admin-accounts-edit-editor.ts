import { Component, Input, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { IUser, User } from 'scheduler-models/users';
import { AuthService } from '../../../../services/auth-service';
import { AdminService } from '../../../../services/admin-service';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { ConfirmationDialog } from '../../../../general/confirmation-dialog/confirmation-dialog';
import { List } from '../../../../general/list/list';
import { Item } from '../../../../general/list/list.model';
import { Router } from '@angular/router';

interface NameData {
  first: string;
  middle: string;
  last: string;
  email: string;
  additionalEmail: string;
}

@Component({
  selector: 'app-admin-accounts-edit-editor',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    List
  ],
  templateUrl: './admin-accounts-edit-editor.html',
  styleUrl: './admin-accounts-edit-editor.scss',
})
export class AdminAccountsEditEditor {
  private _user: User = new User();
  @Input()
  get user(): User {
    return this._user;
  }
  set user(usr) {
    this._user = new User(usr);
    this.setUser();
  }
  emailList = signal<Item[]>([]);
  selectedEmail = signal<string>('');

  nameModel = signal<NameData>({
    first: '',
    middle: '',
    last: '',
    email: '',
    additionalEmail: ''
  });
  nameForm = form(this.nameModel, (s) => {
    required(s.first);
    required(s.last);
    required(s.email, {message: 'required'});
    email(s.email, {message: 'must be in email format'});
    email(s.additionalEmail, {message: 'must be in email format'});
  });

  constructor(
    private authService: AuthService,
    public adminService: AdminService,
    private dialog: MatDialog,
    private router: Router
  ) {}

  setUser() {
    this.nameForm.email().value.set(this.user.emailAddress);
    this.nameForm.first().value.set(this.user.firstName);
    this.nameForm.middle().value.set((this.user.middleName) ? this.user.middleName : '');
    this.nameForm.last().value.set(this.user.lastName);
    this.nameForm.additionalEmail().value.set('');
    const list: Item[] = [];
    this.user.additionalEmails.forEach(em => {
      list.push({id: em, value: em});
    });
    this.emailList.set(list);
  }

  isMetricsOnlyUser(): boolean {
    return !(this.adminService.selectedUser().hasPermission('scheduler', 'employee'));
  }

  selectEmail(id: string) {
    this.selectedEmail.set(id);
  }

  sendTempPassword() {
    this.adminService.sendTempPassword(this.adminService.selectedUser().id).subscribe({
      next: (res) => {
        const iUser = res.body as User;
        if (iUser) {
          const user = new User(iUser);
          this.adminService.accounts().forEach((usr, u) => {
            if (usr.id === user.id) {
              this.adminService.accounts()[u] = user;
            }
          });
          this.adminService.selectedUser.set(user);
        }
      }, error: (err) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    })
  }

  hasPermission(app: string, job: string): boolean {
    return this.adminService.selectedUser().hasPermission(app, job);
  }

  handleClick(app: string, job: string, cb: any) {
    let useField = 'addperm';
    if (!cb.target.checked) {
      useField = 'removeperm';
    }
    const value = `${app}-${job}`;

    this.adminService.updateUser(this.adminService.selectedUser().id, useField, value)
      .subscribe({
      next: (res) => {
        const iUser = res.body as User;
        if (iUser) {
          const user = new User(iUser);
          this.adminService.accounts().forEach((usr, u) => {
            if (usr.id === user.id) {
              this.adminService.accounts()[u] = user;
            }
          });
          this.adminService.selectedUser.set(user);
        }
      }, error: (err) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    })
  }

  unlockUser() {
    this.adminService.updateUser(this.adminService.selectedUser().id, 'unlock', '')
      .subscribe({
      next: (res) => {
        const iUser = res.body as User;
        if (iUser) {
          const user = new User(iUser);
          this.adminService.accounts().forEach((usr, u) => {
            if (usr.id === user.id) {
              this.adminService.accounts()[u] = user;
            }
          });
          this.adminService.selectedUser.set(user);
        }
      }, error: (err) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    })
  }

  deleteUser() {
    const dialogRef = this.dialog.open(ConfirmationDialog, {
      data: {
        title: 'User Delete Confirmation',
        message: 'Are you sure you want to delete this User? This will only happen if '
          + 'there is NO Employee record for this user!',
        negativeButtonTitle: 'No',
        affirmativeButtonTitle: 'Yes'
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.toLowerCase() === 'yes') {
        const userid = this.adminService.selectedUser().id;
        this.adminService.deleteUser(userid).subscribe({
          next: (res) => {
            // a successful deletion, so remove user from account list by creating a new
            // list and omitting the user with this id.
            const list: User[] = [];
            let newUser: User | undefined;
            this.adminService.accounts().forEach(usr => {
              if (usr.id !== userid) {
                list.push(new User(usr));
              }
              if (usr.id === 'new') {
                newUser = new User(usr);
              }
            });
            this.adminService.accounts.set(list);
            if (newUser) {
              this.adminService.selectedUser.set(newUser);
            }
            this.router.navigate(['/admin/accounts/new']);
          }, error: (err) => {
            if (err instanceof HttpErrorResponse) {
              if (err.status >= 400 && err.status < 500) {
                this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
              }
            }
          }
        })
      }
    });
  }

  changeUser(field: string) {
    let value = '';
    let bError = true;
    switch (field.toLowerCase()) {
      case "email":
        bError = this.nameForm.email().invalid();
        value = this.nameForm.email().value();
        break;
      case "first":
        bError = this.nameForm.first().invalid();
        value = this.nameForm.first().value();
        break;
      case "middle":
        value = this.nameForm.middle().value();
        bError = false;
        break;
      case "last":
        bError = this.nameForm.last().invalid();
        value = this.nameForm.last().value();
        break;
      default:
        bError = true;
        value = '';
        break;
    }
    if (!bError) {
      this.authService.updateUser(this.user.id, field, value).subscribe({
        next: (res) => {
          const iUser = res.body as IUser;
          if (iUser) {
            const user = new User(iUser);
            const list: User[] = [];
            this.adminService.accounts().forEach(iusr => {
              const usr = new User(iusr);
              if (usr.id === user.id) {
                list.push(user);
              } else {
                list.push(usr);
              }
            });
            list.sort((a,b) => a.compareTo(b));
            this.adminService.accounts.set(list);
            this.adminService.selectedUser.set(user);
            this.user = user;
          }
        }, error: (err) => {
          if (err instanceof HttpErrorResponse) {
            if (err.status >= 400 && err.status < 500) {
              this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
            }
          }
        }
      });
    }
  }

  addAdditionalEmail() {
    if (this.nameForm.additionalEmail().valid()) {
      const field = 'addemail';
      const value = this.nameForm.additionalEmail().value();
      if (value !== '') {
        this.authService.updateUser(this.user.id, field, value).subscribe({
          next: (res) => {
            const iUser = res.body as IUser;
            if (iUser) {
              const user = new User(iUser);
              const list: User[] = [];
              this.adminService.accounts().forEach(iusr => {
                const usr = new User(iusr);
                if (usr.id === user.id) {
                  list.push(user);
                } else {
                  list.push(usr);
                }
              });
              list.sort((a,b) => a.compareTo(b));
              this.adminService.accounts.set(list);
              this.adminService.selectedUser.set(user);
              this.user = user;
            }
          }, error: (err) => {
            if (err instanceof HttpErrorResponse) {
              if (err.status >= 400 && err.status < 500) {
                this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
              }
            }
          }
        });
      }
    }
  }

  removeAdditionalEmail() {
    const dialogRef = this.dialog.open(ConfirmationDialog, {
      data: {
        title: 'Additional Email Address Delete Confirmation',
        message: 'Are you sure you want to delete this additional email address from the '
          + 'users list?',
        negativeButtonTitle: 'No',
        affirmativeButtonTitle: 'Yes'
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.toLowerCase() === 'yes') {
        this.authService.updateUser(this.user.id, 'removeemail', this.selectedEmail())
          .subscribe({
          next: (res) => {
            const iUser = res.body as IUser;
            if (iUser) {
              const user = new User(iUser);
              const list: User[] = [];
              list.push(new User({
                id: 'new',
                lastName: 'NEW',
                firstName: 'Metrics User',
                emailAddress: '',
                badAttempts: 0,
                passwordExpires: new Date()
              }));
              this.adminService.accounts().forEach(iusr => {
                const usr = new User(iusr);
                if (usr.id === user.id) {
                  list.push(user);
                } else {
                  list.push(usr);
                }
              });
              this.adminService.accounts.set(list);
              this.adminService.selectedUser.set(user);
              this.selectedEmail.set('');
              this.user = user;
            }
          }, error: (err) => {
            if (err instanceof HttpErrorResponse) {
              if (err.status >= 400 && err.status < 500) {
                this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
              }
            }
          }
        });
      }
    });
  }
}
