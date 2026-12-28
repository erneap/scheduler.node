import { Component, Input, output, signal } from '@angular/core';
import { MenuGroup, MenuItem } from 'scheduler-models/general';
import { User } from 'scheduler-models/users';
import { AuthService } from '../../../services/auth-service';
import { NavigationMenuGroupItem } from './navigation-menu-group-item/navigation-menu-group-item';

@Component({
  selector: 'app-navigation-menu-group',
  imports: [
    NavigationMenuGroupItem
  ],
  templateUrl: './navigation-menu-group.html',
  styleUrl: './navigation-menu-group.scss',
})
export class NavigationMenuGroup {
  toggle = output<boolean>();
  user = signal<User>(new User());
  private _group: MenuGroup = new MenuGroup();
  @Input()
  get group(): MenuGroup {
    return this._group;
  }
  set group(grp: MenuGroup) {
    this._group = new MenuGroup(grp);
    const iuser = this.authService.getUser();
    if (iuser) {
      this.user.set(new User(iuser));
      if (this._group.id === 5 && !this.user().hasPermission('scheduler','employee')) {
        this._group.items.push(new MenuItem({
          id: 98,
          name: 'User Profile',
          link: '/metrics/profile',
          showMenu: true,
          application: 'metrics',
          groups: ['geoint', 'xint','mist','admin']
        }));
        this._group.items.push(new MenuItem({
          id: 99,
          name: 'Security Info',
          link: '/metrics/security',
          showMenu: true,
          application: 'metrics',
          groups: ['geoint', 'xint','mist','admin']
        }));
      }
    }
  }

  constructor(
    private authService:AuthService
  ) {}

  onToggle(toggle: boolean) {
    this.toggle.emit(toggle);
  }
}
