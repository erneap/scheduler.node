import { Component, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { email, form, FormField, required } from "@angular/forms/signals";
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { List } from '../../general/list/list';
import { Item } from '../../general/list/list.model';
import { AuthService } from '../../services/auth-service';
import { MatDialog } from '@angular/material/dialog';
import { User } from 'scheduler-models/users';
import { HttpErrorResponse } from '@angular/common/http';

interface ProfileData {
  email: string;
  first: string;
  middle: string;
  last: string;
  emailEditor: string;
}

@Component({
  selector: 'app-metrics-user-profile',
  imports: [
    MatCardModule,
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    List
],
  templateUrl: './metrics-user-profile.html',
  styleUrl: './metrics-user-profile.scss',
})
export class MetricsUserProfile {
  profileModel = signal<ProfileData>({
    email: '',
    first: '',
    middle: '',
    last: '',
    emailEditor: ''
  });
  profileForm = form(this.profileModel, (s) => {
    required(s.email);
    required(s.first);
    required(s.last);
    email(s.email);
    email(s.emailEditor);
  });
  user = signal<string>('');
  selectedEmail = signal<string>('');
  emailList = signal<Item[]>([]);

  constructor(
    private authService: AuthService,
    private dialog: MatDialog
  ) {
    const iUser = this.authService.getUser();
    if (iUser) {
      const user = new User(iUser);
      this.user.set(user.id);
      this.profileForm.email().value.set(user.emailAddress);
      this.profileForm.first().value.set(user.firstName);
      if (user.middleName) {
        this.profileForm.middle().value.set(user.middleName);
      } else {
        this.profileForm.middle().value.set('');
      }
      this.profileForm.last().value.set(user.lastName);
      this.profileForm.emailEditor().value.set('');
      const list: Item[] = [];
      if (user.additionalEmails && user.additionalEmails.length > 0) {
        user.additionalEmails.forEach(em => {
          let found = false;
          list.forEach(item => {
            if (item.id.toLowerCase() === em.toLowerCase()) {
              found = true;
            }
          });
          if (!found) {
            list.push({
              id: em,
              value: em
            });
          }
        });
      }
      this.emailList.set(list);
    }
  }

  updateUserField(field: string) {
    let value = '';
    switch (field.toLowerCase()) {
      case "email":
        value = this.profileForm.email().value();
        break;
      case "first":
        value = this.profileForm.first().value();
        break;
      case "middle":
        value = this.profileForm.middle().value();
        break;
      case "last":
        value = this.profileForm.last().value();
        break;
      default:
        field = '';
        break;
    }
    if (field !== '') {
      this.authService.updateUser(this.user(), field, value).subscribe({
        next: (res) => {
          // no action necessary
        },
        error: err => {
          if (err instanceof HttpErrorResponse) {
            if (err.status >= 400 && err.status < 500) {
              this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
            }
          }
        }
      })
    }
  }

  onAdd() {
    const field = 'addemail';
    const value = this.profileForm.emailEditor().value();
    if (value !== '' && this.profileForm.emailEditor().valid()) {
      this.authService.updateUser(this.user(), field, value).subscribe({
        next: (res) => {
          // no action necessary
        },
        error: err => {
          if (err instanceof HttpErrorResponse) {
            if (err.status >= 400 && err.status < 500) {
              this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
            }
          }
        }
      });
    }
  }

  onClear() {
    this.selectedEmail.set('');
    this.profileForm.emailEditor().value.set('');
  }

  onDelete() {
    const field = 'removeemail';
    const value = this.profileForm.emailEditor().value();
    if (value !== '' && this.profileForm.emailEditor().valid()) {
      this.authService.updateUser(this.user(), field, value).subscribe({
        next: (res) => {
          // no action necessary
        },
        error: err => {
          if (err instanceof HttpErrorResponse) {
            if (err.status >= 400 && err.status < 500) {
              this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
            }
          }
        }
      });
    }
  }

  selectEmail(id: string) {
    this.profileForm.emailEditor().value.set(id);
    this.selectedEmail.set(id);
  }
}
