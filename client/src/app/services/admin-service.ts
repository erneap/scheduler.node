import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AddUserRequest, ForgotPasswordRequest, Permission, UpdateUserRequest, User } from 'scheduler-models/users';
import { Message, PurgeRequest } from 'scheduler-models/general';
import { NewTeam, Team } from 'scheduler-models/scheduler/teams';
import { NewSitePersonnel } from 'scheduler-models/scheduler/sites/web';
import { Item } from '../general/list/list.model';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private authUrl  = `${environment.authUrl}`;
  private schedulerUrl = `${environment.schedulerUrl}`;
  private generalUrl = `${environment.generalUrl}`;
  accounts = signal<User[]>([]);
  permissions = signal<Permission[]>([]);
  selectedUser = signal<User>(new User());
  selectedTeam = signal<string>('new');
  teamList = signal<Item[]>([]);

  constructor(
    private http: HttpClient
  ) {}

  getAllAccounts(): Observable<HttpResponse<User[]>> {
    const url = `${this.authUrl}/users`;
    return this.http.get<User[]>(url, { observe: 'response'});
  }

  getPermissions(): Observable<HttpResponse<Permission[]>> {
    const url = `${this.authUrl}/permissions`;
    return this.http.get<Permission[]>(url, {observe: 'response'});
  }

  addUser(email: string, first: string, middle: string, last: string, passwd: string, 
    perms: string[]): Observable<HttpResponse<User>> {
    const url = `${this.authUrl}/user`;
    const data: AddUserRequest = {
      emailAddress: email,
      firstName: first,
      middleName: middle,
      lastName: last,
      password: passwd,
      application: 'metrics',
      permissions: perms
    };
    return this.http.post<User>(url, data, {observe: 'response'});
  }

  deleteUser(id: string): Observable<HttpResponse<Message>> {
    const url = `${this.authUrl}/user/${id}`;
    return this.http.delete<Message>(url, { observe: 'response'});
  }

  updateUser(id: string, field: string, value: string): Observable<HttpResponse<User>> {
    const url = `${this.authUrl}/user`;
    const data: UpdateUserRequest = {
      id: id,
      field: field,
      value: value
    };
    return this.http.put<User>(url, data, { observe: 'response'});
  }

  getAllTeams(): Observable<HttpResponse<Team[]>> {
    const url = `${this.schedulerUrl}/teams`;
    return this.http.get<Team[]>(url, {observe: 'response'});
  }

  sendTempPassword(id: string): Observable<HttpResponse<User>> {
    const url = `${this.authUrl}/resetadmin`;
    const data: ForgotPasswordRequest = {
      emailAddress: id
    };
    return this.http.post<User>(url, data, {observe: 'response'});
  }

  addTeam(name: string, personnel: NewSitePersonnel[]): Observable<HttpResponse<Team[]>> {
    const url = `${this.schedulerUrl}/team`;
    const data: NewTeam = {
      name: name,
      personnel: personnel
    };
    return this.http.post<Team[]>(url, data, {observe: 'response'});
  }

  purgeData(userid: string, purgeDate: Date): Observable<HttpResponse<Message>> {
    const url = `${this.generalUrl}/purge`;
    purgeDate = new Date(purgeDate);
    const data: PurgeRequest = {
      user: userid,
      purgeDate: purgeDate.getTime()
    };
    return this.http.post<Message>(url, data, {observe: 'response'});
  }
}
