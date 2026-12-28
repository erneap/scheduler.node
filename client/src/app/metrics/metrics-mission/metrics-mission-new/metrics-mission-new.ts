import { Component, signal } from '@angular/core';
import { form, FormField, min, required } from '@angular/forms/signals';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../services/auth-service';
import { SiteService } from '../../../services/site-service';
import { TeamService } from '../../../services/team-service';
import { MetricsService } from '../../../services/metrics.service';
import { Team } from 'scheduler-models/scheduler/teams';
import { HttpErrorResponse } from '@angular/common/http';
import { IMission, Mission } from 'scheduler-models/metrics';
import { Router } from '@angular/router';
import { Item } from '../../../general/list/list.model';

interface NewMissionData {
  missiondate: Date;
  platform: string,
  sortie: number;
  sensor: string;
}

@Component({
  selector: 'app-metrics-mission-new',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule
  ],
  templateUrl: './metrics-mission-new.html',
  styleUrl: './metrics-mission-new.scss',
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
export class MetricsMissionNew {
  newMissionModel = signal<NewMissionData>({
    missiondate: new Date(),
    platform: '',
    sortie: 0,
    sensor: ''
  });
  newMissionForm = form(this.newMissionModel, (s) => {
    required(s.missiondate);
    required(s.platform);
    required(s.sortie, {message: 'required'});
    min(s.sortie, 1, {message: 'greater than 1'});
  });
  sensors = ['pme3', 'pme4'];
  platforms = ['', 'U2', 'GH', 'FMV'];
  team = signal<string>('');
  site = signal<string>('');

  constructor(
    private authService: AuthService,
    private siteService: SiteService,
    private teamService: TeamService,
    private metricsService: MetricsService,
    private router: Router
  ) {
    const iTeam = this.teamService.getTeam();
    if (iTeam) {
      const team = new Team(iTeam);
      this.team.set(team.id);
    }
    const iSiteId = this.siteService.getSite();
    if (iSiteId) {
      this.site.set(iSiteId);
    }
    if (this.team() === '' || this.site() === '') {
      const iUser = this.authService.getUser();
      if (iUser) {
        this.team.set(iUser.team);
        this.site.set(iUser.site);
      }
    }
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

  onAdd() {
    if (this.checkFormValid()) {
      let sensor: string | undefined;
      if (this.newMissionForm.sensor().value() !== '') {
        sensor = this.newMissionForm.sensor().value();
      }
      let date = new Date(this.newMissionForm.missiondate().value());
      date = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      this.metricsService.addMission(this.team(), this.site(), 
        date, this.newMissionForm.platform().value(), this.newMissionForm.sortie().value(), 
        sensor).subscribe({
        next: (res) => {
          const iMsn = res.body as IMission;
          if (iMsn) {
            const msn = new Mission(iMsn);
            this.metricsService.selectedMissionID.set(msn.id);
            this.metricsService.selectedMission.set(msn);
            const end = new Date();
            const start = new Date(end.getTime() - (120 * 24 * 3600000));
            this.metricsService.getMissions(this.team(), this.site(), start, end).subscribe({
              next: (res) => {
                const iMsns = res.body as IMission[];
                if (iMsns && iMsns.length > 0) {
                  const list: Item[] = [];
                  list.push({id: 'new', value: 'Add New Mission'});
                  const missions: Mission[] = [];
                  iMsns.forEach(imsn => {
                    missions.push(new Mission(imsn));
                  });
                  missions.sort((a,b) => b.compareTo(a));
                  missions.forEach(msn => {
                    const value = `(${msn.platformID.toUpperCase()}) `
                      + `${this.convertDate(msn.missionDate)} #${msn.sortieID}`;
                    list.push({id: msn.id, value: value});
                  });
                  this.metricsService.missions.set(list);
                }
                this.router.navigate(['/metrics/mission/edit']);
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
    this.newMissionForm.missiondate().value.set(new Date());
    this.newMissionForm.platform().value.set('');
    this.newMissionForm.sortie().value.set(0);
    this.newMissionForm.sensor().value.set('');
  }

  getErrorMessage(field: string): string {
    let answer = '';
    if (field.toLowerCase() === 'sortie') {
      if (this.newMissionForm.sortie().invalid()) {
        this.newMissionForm.sortie().errors().forEach(err => {
          if (answer !== '') {
            answer += ', ';
          }
          answer += err.message;
        });
      }
    }
    return answer;
  }

  checkFormValid(): boolean {
    let answer = this.newMissionForm().valid();
    if (answer && this.newMissionForm.platform().value().toLowerCase() === 'u2') {
      answer = (this.newMissionForm.sensor().value() !== '');
    }
    return answer;
  }
}
