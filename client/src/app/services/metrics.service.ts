import { Injectable, signal } from '@angular/core';
import { CacheService } from './cache.service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { GroundSystem, ISystemInfo, SystemInfo } from 'scheduler-models/metrics/systemdata';
import { IMission, IOutage, Mission, NewMission, NewOutage, Outage, UpdateMission, UpdateOutage } from 'scheduler-models/metrics';
import { map, Observable } from 'rxjs';
import { Item } from '../general/list/list.model';

@Injectable({
  providedIn: 'root',
})
export class MetricsService extends CacheService {
  metricsUrl = `${environment.metricsUrl}`;
  missions = signal<Item[]>([]);
  selectedMissionID = signal<string>('new');
  selectedMission= signal<Mission>(new Mission());
  outages = signal<Item[]>([]);
  selectedOutageID = signal<string>('new');
  groundSystems = signal<GroundSystem[]>([]);

  constructor(
    private http: HttpClient
  ) {
    super();
  }

  setSystemInfo(initial: SystemInfo | undefined) {
    if (initial) {
      this.setItem('initial', new SystemInfo(initial));
    }
  }

  getSystemInfo(): ISystemInfo | undefined {
    const iInitial = this.getItem<ISystemInfo>('initial');
    if (iInitial) {
      return new SystemInfo(iInitial);
    }
    return undefined;
  }

  clearSystemInfo(): void {
    this.removeItem('initial');
  }

  private convertDate(date: Date): string {
    date = new Date(date);
    let answer = `${date.getFullYear()}-`;
    if (date.getMonth() < 9) {
      answer += '0';
    }
    answer += `${date.getMonth()+1}-`;
    if (date.getDate() < 10) {
      answer += '0';
    }
    answer += `${date.getDate()}`;
    return answer;
  }

  getMissions(team: string, site: string, start: Date, end: Date)
    : Observable<HttpResponse<IMission[]>> {
    const url = `${this.metricsUrl}/missions/byPeriod/${team}/${site}/`
      + `${this.convertDate(start)}/${this.convertDate(end)}`;
    return this.http.get<IMission[]>(url, {observe: 'response'});
  }

  getMission(id: string): Observable<HttpResponse<IMission>> {
    const url = `${this.metricsUrl}/mission/${id}`;
    return this.http.get<IMission>(url, {observe: 'response'});
  }

  addMission(team: string, site: string, date: Date, platform: string, sortie: number, 
    sensor?: string): Observable<HttpResponse<IMission>> {
    const url = `${this.metricsUrl}/mission`;
    const data: NewMission = {
      team: team,
      site: site,
      missionDate: new Date(date),
      platform: platform,
      sortie: sortie,
      sensor: sensor
    }
    return this.http.post<IMission>(url, data, {observe: 'response'});
  }

  updateMission(msnid: string, field: string, value: string, senid?: string)
    : Observable<HttpResponse<IMission>> {
    let url = `${this.metricsUrl}/mission`;
    if (senid && senid !== '') {
      url += '/sensor';
    }
    const data: UpdateMission = {
      id: msnid,
      sensorid: (senid) ? senid : '',
      field: field,
      value: value
    };
    return this.http.put<IMission>(url, data, { observe: 'response'});
  }

  deleteMission(msnid: string): Observable<HttpResponse<IMission[]>> {
    const url = `${this.metricsUrl}/mission/${msnid}`;
    return this.http.delete<IMission[]>(url, {observe: 'response'});
  }

  getOutages(team: string, site: string, start: Date, end: Date)
    : Observable<HttpResponse<IOutage[]>> {
    const url = `${this.metricsUrl}/outages/forperiod/${team}/${site}/`
      + `${this.convertDate(start)}/${this.convertDate(end)}`;
    return this.http.get<IOutage[]>(url, {observe: 'response'});
  }

  getOutage(id: string): Observable<HttpResponse<IOutage>> {
    const url = `${this.metricsUrl}/outage/${id}`;
    return this.http.get<IOutage>(url, {observe: 'response'});
  }

  addOutage(team: string, site: string, system: string, enclave: string, date: Date)
    : Observable<HttpResponse<IOutage>> {
    const url = `${this.metricsUrl}/outage`;
    const data: NewOutage = {
      team: team,
      site: site,
      system: system,
      enclave: enclave,
      outagedate: date
    };
    return this.http.post<IOutage>(url, data, {observe: 'response'});
  }

  updateOutage(id: string, field: string, value: string): Observable<HttpResponse<IOutage>> {
    const url = `${this.metricsUrl}/outage`;
    const data: UpdateOutage = {
      id: id,
      field: field,
      value: value
    };
    return this.http.put<IOutage>(url, data, {observe: 'response'});
  }

  deleteOutage(id: string): Observable<HttpResponse<IOutage[]>> {
    const url = `${this.metricsUrl}/outage/${id}`;
    return this.http.delete<IOutage[]>(url, {observe: 'response'});
  }
}
