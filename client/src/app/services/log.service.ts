import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Log, LogList } from 'scheduler-models/general';

@Injectable({
  providedIn: 'root',
})
export class LogService {
  generalApi = `${environment.generalUrl}`

  constructor(
    private http: HttpClient
  ) {}

  getAllApplications(): Observable<HttpResponse<LogList>> {
    const url = `${this.generalApi}/logs`;
    return this.http.get<LogList>(url, {observe: 'response'});
  }

  private convertDate(date: Date): string {
    date = new Date(date);
    let answer = `${date.getFullYear()}-`;
    if (date.getMonth() < 9) {
      answer += '0';
    }
    answer += `${date.getMonth() + 1}-`;
    if (date.getDate() < 10) {
      answer += '0';
    }
    answer += `${date.getDate()}`;
    return answer;
  }

  getLogEntries(application: string, start: Date, end: Date): Observable<HttpResponse<Log>> {
    let url = `${this.generalApi}/log`;
    start = new Date(start);
    end = new Date(end);
    if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth() 
      && start.getDate() === end.getDate()) {
      url += `/${application}`;
    } else {
      url += `/dates/${application}/${this.convertDate(start)}/${this.convertDate(end)}`;
    }
    console.log(url);
    return this.http.get<Log>(url, {observe: 'response'});
  }
}
