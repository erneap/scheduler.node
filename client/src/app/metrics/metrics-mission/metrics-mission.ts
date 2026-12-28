import { Component, signal } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { List } from '../../general/list/list';
import { AuthService } from '../../services/auth-service';
import { MetricsService } from '../../services/metrics.service';
import { SiteService } from '../../services/site-service';
import { TeamService } from '../../services/team-service';
import { Team } from 'scheduler-models/scheduler/teams';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterOutlet } from '@angular/router';
import { IMission, Mission } from 'scheduler-models/metrics';
import { Item } from '../../general/list/list.model';

@Component({
  selector: 'app-metrics-mission',
  imports: [
    List,
    RouterOutlet
  ],
  templateUrl: './metrics-mission.html',
  styleUrl: './metrics-mission.scss',
})
export class MetricsMission {
  team = signal<string>('');
  site = signal<string>('');

  constructor(
    private authService: AuthService,
    public metricsService: MetricsService,
    private siteService: SiteService,
    private teamService: TeamService,
    private router: Router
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
    this.setMissionList();
    if (this.metricsService.selectedMissionID() === 'new') {
      this.router.navigate(['/metrics/mission/new']);
    } else {
      this.router.navigate(['/metrics/mission/edit']);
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

  setMissionList() {
    let end = new Date();
    end = new Date(Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()+1));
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
          this.metricsService.selectedMission.set(new Mission());
          this.metricsService.selectedMissionID.set('new');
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

  getListHeight(): number {
    return window.innerHeight - 130;
  }

  selectMission(id: string) {
    this.metricsService.selectedMissionID.set(id);
    if (id.toLowerCase() === 'new') {
      this.router.navigate(['/metrics/mission/new'])
    } else {
      this.router.navigate(['/metrics/mission/edit']);
    }
  }
}
