import { Component, input, model, output } from '@angular/core';
import { User } from 'scheduler-models/users';
import { Item } from '../../../general/list/list.model';

@Component({
  selector: 'app-admin-accounts-list',
  imports: [],
  templateUrl: './admin-accounts-list.html',
  styleUrl: './admin-accounts-list.scss',
})
export class AdminAccountsList {
  accounts = input<User[]>([]);
  selectedItem = model<string>();
  selected = output<string>({alias: 'itemSelected'});

  getListMaxHeight(): string {
    const height = window.innerHeight - 180;
    const users = height / 22;
    const rows = Math.floor(this.accounts().length / users) + 1;
    return `max-height: ${height}px;width: ${rows * 202}px;`;
  }

  getClasses(user: User): string {
    let answer = "flexlayout row center user ";
    const expired = new Date(user.passwordExpires.getTime() + (180 * 24 * 3600000));
    const now = new Date();
    if (user.id === this.selectedItem()) {
      answer += "selected";
    } else if (user.badAttempts > 2) {
      answer += "locked";
    } else if (expired.getTime() < now.getTime()) {
      const days = Math.floor((now.getTime() - expired.getTime()) / (24 * 3600000));
      if (days > 90) {
        answer += 'old';
      } else {
        answer += 'expired';
      }
    } else {
      answer += 'good';
    }
    return answer;
  }

  selectUser(id: string) {
    this.selected.emit(id);
  }
}
