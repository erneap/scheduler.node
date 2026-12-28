import { Component, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { List } from '../general/list/list';
import { Item } from '../general/list/list.model';
import { AuthService } from '../services/auth-service';
import { User } from 'scheduler-models/users';
import { form, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { environment } from '../../environments/environment';
import { SiteService } from '../services/site-service';
import { TeamService } from '../services/team-service';
import { Team } from 'scheduler-models/scheduler/teams';
import { ReportRequest } from 'scheduler-models/general';
import { HttpClient } from '@angular/common/http';

interface ReportData {
  year: number;
  month: number;
  company: string;
  date: Date;
  limits: string;
  enddate: Date;
  daily: boolean;
}

@Component({
  selector: 'app-reports',
  imports: [
    MatCardModule,
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatSelectModule,
    MatButtonModule,
    List
  ],
  templateUrl: './reports.html',
  styleUrl: './reports.scss',
  providers: [
    { provide: MAT_MOMENT_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } },
    {
        provide: DateAdapter,
        useClass: MomentDateAdapter,
        deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS]
    },
    { provide: MAT_DATE_FORMATS, useValue: MAT_MOMENT_DATE_FORMATS },
  ]
})
export class Reports {
  reportItems = signal<Item[]>([]);
  selectedReport = signal<string>('');
  reportModel = signal<ReportData>({
    year: (new Date()).getFullYear(),
    month: (new Date()).getMonth(),
    company: 'rtx',
    date: new Date(),
    limits: 'all',
    enddate: new Date(),
    daily: false
  });
  reportForm = form(this.reportModel);
  months = [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'];
  limits: string[] = ['Full Report', 'GEOINT Only', 'SYERS Only', 'DDSA Only', 
    'XINT Only'];
  limitValues: string[] = ['all', 'geoint', 'syers', 'ddsa', 'xint'];
  companyList = signal<string[]>([]);
  team = signal<string>('');

  constructor(
    private authService: AuthService,
    private siteService: SiteService,
    private teamService: TeamService,
    private http: HttpClient
  ) {
    const list: Item[] = [];
    const iUser = this.authService.getUser();
    const user = new User(iUser);
    const employee = user.hasPermission('scheduler', 'employee');
    const leader = (user.hasPermission('scheduler', 'scheduler') 
      || user.hasPermission('scheduler', 'siteleader'));
    const company = (user.hasPermission('scheduler', 'companylead'));
    const metrics = (user.hasPermission('metrics', 'geoint') 
      || user.hasPermission('metrics', 'xint') || user.hasPermission('metrics', 'mist'));
    const admin = (user.hasPermission('scheduler', 'admin') 
      || user.hasPermission('metrics', 'admin'));
    if (employee || leader || company || admin) {
      list.push({id: 'schedule', value: 'Site Schedule'});
    }
    if (leader || company || admin) {
      list.push({id: 'leave', value: 'Site PTO/Holiday Listing'});
      list.push({id: 'chargenumber', value: 'Site/Company Charge Number Report'});
      list.push({id: 'mids', value: 'Site MidShift Schedule'});
      list.push({id: 'mods', value: 'Site ModTime Listing'});
      list.push({id: 'cofs', value: 'Site CofS Data'});
      list.push({id: 'enterprise', value: 'Site MSP Finder Data'});
    }
    if (metrics || admin) {
      list.push({id: 'msnsummary', value: 'Mission Summary'});
      list.push({id: 'draw', value: 'Draw Report'});
    }
    this.reportItems.set(list);
    const iTeam = this.teamService.getTeam();
    if (iTeam) {
      const team = new Team(iTeam);
      this.team.set(team.id);
      const companies: string[] = [];
      team.companies.forEach(co => {
        companies.push(co.id);
      });
      this.companyList.set(companies);
    }
  }

  selectRpt(id: string) {
    this.selectedReport.set(id);
  }

  convertDate(date: Date): string {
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

  onCreate() {
    const url = `${environment.generalUrl}/report`;
    let contentType = 'application/vnd.openxmlformat-officedocument.spreadsheetml.sheet';
    const data: ReportRequest = {
      reportType: this.selectedReport(),
      includeDaily: this.reportForm.daily().value()
    }
    data.teamid = this.team();
    const iSite = this.siteService.getSite();
    if (iSite) {
      data.siteid = iSite;
    }
    const iUser = this.authService.getUser();
    if (iUser) {
      const user = new User(iUser);
      data.userid = user.id;
    }
    switch (data.reportType.toLowerCase()) {
      case "schedule":
      case "enterprise":
        const year = this.reportForm.year().value();
        data.startDate = `${year}-01-01`;
        data.endDate = `${year}-12-31`;
        break;
      case "leave":
        const year2 = this.reportForm.year().value();
        data.startDate = `${year2}-01-01`;
        data.endDate = `${year2}-12-31`;
        data.companyid = this.reportForm.company().value();
        break;
      case "chargenumber":
        data.startDate = this.convertDate(this.reportForm.date().value());
        data.companyid = this.reportForm.company().value();
        break;
      case "mods":
        data.startDate = this.convertDate(new Date());
        break;
      case "cofs":
        const date = new Date(Date.UTC(this.reportForm.year().value(), 
          this.reportForm.month().value(), 1));
        data.startDate = this.convertDate(date);
        contentType = 'application/zip';
        break;
      case "msnsummary":
      case "draw":
        data.startDate = this.convertDate(this.reportForm.date().value());
        data.endDate = this.convertDate(this.reportForm.enddate().value());
        data.subreport = this.reportForm.limits().value();
        break;
    }
    this.http.post(url, data, { responseType: 'blob', observe: 'response'})
      .subscribe(file => {
      if (file.body) {
        const blob = new Blob([file.body], {type: contentType});
        let contentDisposition = file.headers.get('Content-Disposition');
        let parts = contentDisposition?.split(' ');
        let fileName = '';
        parts?.forEach(pt => {
          if (pt.startsWith('filename')) {
            let fParts = pt.split('=');
            if (fParts.length > 1) {
              fileName = fParts[1];
            }
          }
        });
        if (!fileName) {
          fileName = 'unknownrpt.xlsx';
        }
        const url = window.URL.createObjectURL(blob);
        
        const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();

        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    });
  }
}
