import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { AuthService } from '../../../services/auth-service';
import { SiteService } from '../../../services/site-service';
import { TeamService } from '../../../services/team-service';
import { MetricsService } from '../../../services/metrics.service';
import { Router } from '@angular/router';
import { Team } from 'scheduler-models/scheduler/teams';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { HttpErrorResponse } from '@angular/common/http';
import { IOutage, Outage } from 'scheduler-models/metrics';
import { Item } from '../../../general/list/list.model';

interface NewOutageData {
  system: string;
  enclave: string;
  outageDate: Date;
}

@Component({
  selector: 'app-metrics-ground-outage-new',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './metrics-ground-outage-new.html',
  styleUrl: './metrics-ground-outage-new.scss',
  providers: [
    { provide: MAT_MOMENT_DATE_ADAPTER_OPTIONS, useValue: { useUtc: false } },
    {
        provide: DateAdapter,
        useClass: MomentDateAdapter,
        deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS]
    },
    { provide: MAT_DATE_FORMATS, useValue: MAT_MOMENT_DATE_FORMATS },
  ]
})
export class MetricsGroundOutageNew {
  outageModel = signal<NewOutageData>({
    system: '',
    enclave: '',
    outageDate: new Date()
  });
  outageForm = form(this.outageModel, (s) => {
    required(s.system);
    required(s.enclave);
    required(s.outageDate);
  });
  team = signal<string>('');
  site = signal<string>('');
  enclaves = signal<string[]>([]);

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
  }

  setEnclaves() {
    this.outageForm.enclave().value.set('');
    const list: string[] = [];
    const system = this.outageForm.system().value();
    this.metricsService.groundSystems().forEach(sys => {
      if (system.toLowerCase() === sys.id.toLowerCase()) {
        sys.enclaves.forEach(c => {
          list.push(c);
        });
      }
    });
    this.enclaves.set(list);
  }

  onClear() {
    this.outageForm.system().value.set('');
    this.outageForm.enclave().value.set('');
    this.outageForm.outageDate().value.set(new Date());
    this.setEnclaves();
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
    if (this.outageForm().valid()) {
      const system = this.outageForm.system().value();
      const enclave = this.outageForm.enclave().value();
      let date = new Date(this.outageForm.outageDate().value());
      this.metricsService.addOutage(this.team(), this.site(), system, enclave, date).subscribe({
        next: (res) => {
          const iOutage = res.body as IOutage;
          if (iOutage) {
            const outage = new Outage(iOutage)
            this.metricsService.selectedOutageID.set(outage.id);
            const end = new Date();
            const start = new Date(end.getTime() - (365 * 24 * 3600000));
            this.metricsService.getOutages(this.team(), this.site(), start, end).subscribe({
              next: (r) => {
                const iOutages = r.body as IOutage[];
                if (iOutages && iOutages.length > 0) {
                  const list: Item[] = [];
                  list.push({id: 'new', value: 'Add New Ground Outage'});
                  iOutages.forEach(iOut => {
                    const out = new Outage(iOut);
                    const label = `${this.convertDate(out.outageDate)} `
                      + `${out.groundSystem}/${out.classification} (`
                      + `${(out.capability) ? out.capability : 'PMC'})`;
                    list.push({id: out.id, value: label});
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
            this.router.navigate(['/metrics/ground/edit'])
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
}
