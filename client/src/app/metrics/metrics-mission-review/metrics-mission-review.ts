import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { AuthService } from '../../services/auth-service';
import { SiteService } from '../../services/site-service';
import { TeamService } from '../../services/team-service';
import { MetricsService } from '../../services/metrics.service';
import { Team } from 'scheduler-models/scheduler/teams';
import { IMissionDay, MissionDay } from './metrics-mission-review.models';
import { HttpErrorResponse } from '@angular/common/http';
import { IMission, Mission } from 'scheduler-models/metrics';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MetricsMissionReviewDay } from './metrics-mission-review-day/metrics-mission-review-day';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';

interface ReviewData {
  start: Date;
  end: Date;
}

@Component({
  selector: 'app-metrics-mission-review',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MetricsMissionReviewDay
  ],
  templateUrl: './metrics-mission-review.html',
  styleUrl: './metrics-mission-review.scss',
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
export class MetricsMissionReview {
  reviewModel = signal<ReviewData>({
    start: new Date(),
    end: new Date()
  });
  reviewForm = form(this.reviewModel, (s) => {
    required(s.start);
    required(s.end);
  });
  site = signal<string>('');
  team = signal<string>('');

  days = signal<MissionDay[]>([])

  constructor(
    private authService: AuthService,
    private siteService: SiteService,
    private teamService: TeamService,
    private metricsService: MetricsService
  ) {
    const iTeam = this.teamService.getTeam();
    if (iTeam) {
      const team = new Team(iTeam);
      this.team.set(team.id);
    }
    const iSite = this.siteService.getSite();
    if (iSite) {
      this.site.set(iSite);
    }
    if (this.team() === '' || this.site() === '') {
      const iUser = this.authService.getUser();
      if (iUser) {
        this.team.set(iUser.team);
        this.site.set(iUser.site);
      }
    }
    let now = new Date();
    now = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    this.reviewForm.end().value.set(now);
    now = new Date(now.getTime() - (7 * 24 * 3600000));
    this.reviewForm.start().value.set(now);
    this.setMissionDays();
  }

  setMissionDays() {
    const start = new Date(this.reviewForm.start().value());
    const end = new Date(this.reviewForm.end().value());
    const list: MissionDay[] = [];
    let current = new Date(start);
    while (current.getTime() <= end.getTime()) {
      const day = new MissionDay();
      day.date = current;
      list.push(day);
      current = new Date(current.getTime() + (24 * 3600000));
    }
    this.metricsService.getMissions(this.team(), this.site(), start, end).subscribe({
      next: (res) => {
        const iMsns = res.body as IMission[];
        if (iMsns) {
          iMsns.forEach(imsn => {
            const msn = new Mission(imsn);
            let found = false;
            list.forEach(day => {
              if (!found && day.date.getUTCFullYear() === msn.missionDate.getUTCFullYear() 
                && day.date.getUTCMonth() === msn.missionDate.getUTCMonth()
                && day.date.getUTCDate() === msn.missionDate.getUTCDate()) {
                found = true;
                day.addMission(msn);
              }
            });
          });
          list.sort((a,b) => b.compareTo(a));
          this.days.set(list);
        }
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

  changeDay(field: string) {
    const start = new Date(this.reviewForm.start().value());
    const end = new Date(this.reviewForm.end().value());
    if (field.toLowerCase() === 'start') {
      if (start.getTime() > end.getTime()) {
        this.reviewForm.end().value.set(start);
      }
    } else {
      if (end.getTime() < start.getTime()) {
        this.reviewForm.start().value.set(end);
      }
    }
    this.setMissionDays();
  }

  viewerStyle(): string {
    const width = window.innerWidth - ((this.authService.showMenu()) ? 230 : 30);
    const height = window.innerHeight - 155;
    return `min-width: ${width}px;max-width: ${width}px;min-height: ${height}px;`
      + `max-height: ${height}px;`;
  }
}
