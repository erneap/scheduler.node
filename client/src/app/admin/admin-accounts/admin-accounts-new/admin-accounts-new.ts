import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../../services/auth-service';
import { AdminService } from '../../../services/admin-service';
import { HttpErrorResponse } from '@angular/common/http';
import { IUser, User } from 'scheduler-models/users';
import { Router } from '@angular/router';

interface NewUserData {
  email: string;
  first: string;
  middle: string;
  last: string;
  password1: string;
  password2: string;
  permAdmin: boolean;
  permGEOINT: boolean;
  permMIST: boolean;
  permXINT: boolean;
}
@Component({
  selector: 'app-admin-accounts-new',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './admin-accounts-new.html',
  styleUrl: './admin-accounts-new.scss',
})
export class AdminAccountsNew {
  newUserModel = signal<NewUserData>({
    email: '',
    first: '',
    middle: '',
    last: '',
    password1: '',
    password2: '',
    permAdmin: false,
    permGEOINT: false,
    permMIST: false,
    permXINT: false
  });
  newUserForm = form(this.newUserModel, (s) => {
    required(s.email);
    required(s.first);
    required(s.last);
  })
  minimumLengthStyle = signal<string>('background-color: red;');
  minimumLowerStyle = signal<string>('background-color: red;');
  minimumUpperStyle = signal<string>('background-color: red;');
  minimumNumberStyle = signal<string>('background-color: red;');
  minimumSpecialStyle = signal<string>('background-color: red;');
  mustMatchStyle = signal<string>('background-color: red;');
  passwordValid = signal<boolean>(false);
  permissionValid = signal<boolean>(false);
  permlist: string[] = [];

  constructor(
    private authService: AuthService,
    public adminService: AdminService,
    private router: Router
  ) { }

  checkPasswords() {
    const passwd1 = this.newUserForm.password1().value();
    const passwd2 = this.newUserForm.password2().value();

    const hasMinimum = (passwd1.length >= 10);
    let upper = 0;
    let lower = 0;
    let numeric = 0;
    let special = 0;
    let upperRE = new RegExp("[A-Z]");
    let lowerRE = new RegExp("[a-z]");
    let numericRE = new RegExp("[0-9]");
    let password = passwd1;
    for (var i=0; i < password.length; i++) {
        let ch = password.substring(i, i+1);
        if (upperRE.test(ch)) {
            upper++;
        } else if (lowerRE.test(ch)) {
            lower++;
        } else if (numericRE.test(ch)) {
            numeric++;
        } else {
            special++;
        }
    }
    if (hasMinimum) {
      this.minimumLengthStyle.set('background-color: green;');
    } else {
      this.minimumLengthStyle.set('background-color: red;');
    }
    if (lower > 1) {
      this.minimumLowerStyle.set('background-color: green;');
    } else {
      this.minimumLowerStyle.set('background-color: red;');
    }
    if (upper > 1) {
      this.minimumUpperStyle.set('background-color: green;');
    } else {
      this.minimumUpperStyle.set('background-color: red;');
    }
    if (numeric > 1) {
      this.minimumNumberStyle.set('background-color: green;');
    } else {
      this.minimumNumberStyle.set('background-color: red;');
    }
    if (special > 1) {
      this.minimumSpecialStyle.set('background-color: green;');
    } else {
      this.minimumSpecialStyle.set('background-color: red;');
    }
    if (passwd1.length > 0 && passwd1 === passwd2) {
      this.mustMatchStyle.set('background-color: green;');
    } else {
      this.mustMatchStyle.set('background-color: red;');
    }
    this.passwordValid.set(hasMinimum && lower > 1 && upper > 1 && numeric > 1 
      && passwd1 === passwd2);
  }

  hasPermission(app: string, job: string): boolean {
    let answer = false;
    this.permlist.forEach(perm => {
      const permparts = perm.split('-');
      if (app.toLowerCase() === permparts[0].toLowerCase() 
        && job.toLowerCase() === permparts[1].toLowerCase()) {
        answer = true;
      }
    });
    return answer;
  }

  handleClick(app: string, job: string, cb: any) {
    let useField = 'add';
    if (!cb.target.checked) {
      useField = 'remove';
    }
    const value = `${app.toLowerCase()}-${job.toLowerCase()}`;

    let found = -1;
    this.permlist.forEach((perm, p) => {
      if (perm === value) {
        found = p;
      }
    });

    if (useField === 'add' && found < 0) {
      this.permlist.push(value);
    } else if (useField === 'remove' && found >= 0) {
      this.permlist.splice(found, 1);
    }
  }

  onClear() {
    this.newUserForm.email().value.set('');
    this.newUserForm.first().value.set('');
    this.newUserForm.middle().value.set('');
    this.newUserForm.last().value.set('');
    this.newUserForm.password1().value.set('');
    this.newUserForm.password2().value.set('');
    this.newUserForm.permAdmin().value.set(false);
    this.newUserForm.permGEOINT().value.set(false);
    this.newUserForm.permMIST().value.set(false);
    this.newUserForm.permXINT().value.set(false);
    this.checkPasswords();
    this.permlist = [];
  }

  onAdd() {
    if (this.newUserForm().valid() && this.passwordValid() && this.permlist.length > 0) {
      this.adminService.addUser(this.newUserForm.email().value(), 
        this.newUserForm.first().value(), this.newUserForm.middle().value(),
        this.newUserForm.last().value(), this.newUserForm.password1().value(),
        this.permlist).subscribe({
        next: (res) => {
          const iuser = res.body as IUser;
          if (iuser) {
            const user = new User(iuser);
            const accounts = this.adminService.accounts();
            let found = -1;
            accounts.forEach((usr, u) => {
              if (usr.id === 'new') {
                found = u;
              }
            });
            if (found >= 0) {
              accounts.splice(found, 1);
            }
            accounts.push(user);
            accounts.sort((a,b) => a.compareTo(b));

            const list: User[] = [];
            list.push(new User({
              id: 'new',
              lastName: 'NEW',
              firstName: 'Metrics User',
              emailAddress: '',
              badAttempts: 0,
              passwordExpires: new Date()
            }));
            accounts.forEach(usr => {
              list.push(new User(usr));
            });
            this.adminService.selectedUser.set(user);
            this.adminService.accounts.set(list);
            this.router.navigate(['/admin/accounts/edit']);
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
  }
}
