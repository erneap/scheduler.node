import { Component, signal } from '@angular/core';
import { List } from '../../general/list/list';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { MetricsService } from '../../services/metrics.service';
import { SiteService } from '../../services/site-service';
import { TeamService } from '../../services/team-service';
import { Team } from 'scheduler-models/scheduler/teams';
import { HttpErrorResponse } from '@angular/common/http';
import { IOutage, Outage } from 'scheduler-models/metrics';
import { Item } from '../../general/list/list.model';
import { GroundSystem } from 'scheduler-models/metrics/systemdata';

@Component({
  selector: 'app-metrics-ground-outage',
  imports: [
    List,
    RouterOutlet
  ],
  templateUrl: './metrics-ground-outage.html',
  styleUrl: './metrics-ground-outage.scss',
})
export class MetricsGroundOutage {
  team = signal<string>('');
  site = signal<string>('');

  constructor(
    private authService: AuthService,
    private siteService: SiteService,
    private teamService: TeamService,
    public metricsService: MetricsService,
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
    this.getOutages();
    this.setGroundSystems();
    if (this.metricsService.selectedOutageID() === 'new') {
      this.router.navigate(['/metrics/ground/new']);
    } else {
      this.router.navigate(['/metrics/ground/edit']);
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

  getOutages() {
    const end = new Date();
    const start = new Date(end.getTime() - (365 * 24 * 3600000));
    this.metricsService.getOutages(this.team(), this.site(), start, end).subscribe({
      next: (res) => {
        const iOutages = res.body as IOutage[];
        if (iOutages && iOutages.length > 0) {
          const list: Item[] = [];
          list.push({id: 'new', value: 'Add New Ground Outage'});
          iOutages.forEach(iOut => {
            const outage = new Outage(iOut);
            const label = `${this.convertDate(outage.outageDate)} ${outage.groundSystem}/`
              + `${outage.classification} (${(outage.capability) ? outage.capability : 'PMC'})`;
            list.push({id: outage.id, value: label});
          });
          this.metricsService.outages.set(list);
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

  setGroundSystems() {
    const systems: GroundSystem[] = [];
    if (this.metricsService.getSystemInfo()) {
      if (this.metricsService.getSystemInfo()!.groundSystems) {
        this.metricsService.getSystemInfo()!.groundSystems!.forEach(sys => {
          systems.push(new GroundSystem(sys))
        });
        systems.sort((a,b) => a.compareTo(b));
        this.metricsService.groundSystems.set(systems);
      }
    }
  }

  getListHeight(): number {
    return window.innerHeight - 130;
  }

  selectOutage(id: string) {
    this.metricsService.selectedOutageID.set(id)
    if (id.toLowerCase() === 'new') {
      this.router.navigate(['/metrics/ground/new'])
    } else {
      this.router.navigate(['/metrics/ground/edit']);
    }
  }
}
