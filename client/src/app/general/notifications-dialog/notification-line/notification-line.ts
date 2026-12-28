import { Component, input, output, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { ShowOnDirtyErrorStateMatcher } from '@angular/material/core';
import { Notice } from 'scheduler-models/general';
import { User } from 'scheduler-models/users';

interface NoticeData {
  isChecked: boolean;
}

@Component({
  selector: 'app-notification-line',
  imports: [
    FormField
  ],
  templateUrl: './notification-line.html',
  styleUrl: './notification-line.scss',
})
export class NotificationLine {
  notice = input<Notice>(new Notice());
  users = input<User[]>([]);
  checked = output<string>();
  formatter = Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });
  noticeModel = signal<NoticeData>({
    isChecked: false,
  });
  noticeForm = form(this.noticeModel);

  getUser(id: string): string {
    let answer = "";
    this.users().forEach(user => {
      if (user.id === id) {
        answer = user.getFirstLast();
      }
    });
    return answer;
  }

  onCheck() {
    const isChecked = this.noticeForm.isChecked().value();
    this.checked.emit(`${this.notice().id}|${isChecked}`);
  }
}
