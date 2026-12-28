import { Component, inject, model, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Notice } from 'scheduler-models/general';
import { IUser, User } from 'scheduler-models/users';
import { AuthService } from '../../services/auth-service';
import { AdminService } from '../../services/admin-service';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationLine } from './notification-line/notification-line';
import { NoticeService } from '../../services/notice-service';

export interface NotificationsData {
  notices: Notice[];
}

@Component({
  selector: 'app-notifications-dialog',
  imports: [
    MatButtonModule,
    MatDialogModule,
    NotificationLine
],
  templateUrl: './notifications-dialog.html',
  styleUrl: './notifications-dialog.scss',
})
export class NotificationsDialog {
  readonly dialogRef = inject(MatDialogRef<NotificationsDialog>);
  readonly data = inject<NotificationsData>(MAT_DIALOG_DATA);
  answer = model<string>('no');
  users = signal<User[]>([]);
  acknowledgeList = signal<string[]>([]);

  constructor(
    private authService: AuthService,
    private adminService: AdminService,
    public noticeService: NoticeService
  ) {
    this.adminService.getAllAccounts().subscribe({
      next: (res) => {
        const list: User[] = [];
        const iUsers = res.body as IUser[];
        if (iUsers && iUsers.length > 0) {
          iUsers.forEach(iuser => {
            list.push(new User(iuser));
          });
        }
        this.users.set(list);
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

  onChecked(line: string) {
    const [id, sChecked] = line.split('|');
    if (sChecked.toLowerCase() === 'true') {
      let found = false;
      this.acknowledgeList().forEach(sid => {
        if (sid === id) {
          found = true;
        }
      });
      if (!found) {
        const list = this.acknowledgeList();
        list.push(id);
        this.acknowledgeList.set(list);
      }
    } else {
      let found = -1;
      this.acknowledgeList().forEach((sid, s) => {
        if (sid === id) {
          found = s;
        }
      });
      if (found >= 0) {
        const list = this.acknowledgeList();
        list.splice(found, 1);
        this.acknowledgeList.set(list);
      }
    }
  }

  onAcknowledgeSome() {
    this.noticeService.acknowledgeNotices(this.acknowledgeList()).subscribe({
      next: (res) => {
        // no action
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

  onAcknowledgeAll() {
    const list: string[] = []
    this.noticeService.notices().forEach(inote => {
      list.push(`${inote.id}`);
    });
    this.noticeService.acknowledgeNotices(list).subscribe({
      next: (res) => {
        this.dialogRef.close();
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
