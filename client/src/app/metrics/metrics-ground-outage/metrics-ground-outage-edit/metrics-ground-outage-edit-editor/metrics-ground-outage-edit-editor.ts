import { Component, Input, signal } from '@angular/core';
import { disabled, form, FormField, min, required } from '@angular/forms/signals';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../../services/auth-service';
import { MetricsService } from '../../../../services/metrics.service';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { IOutage, Outage } from 'scheduler-models/metrics';
import { SiteService } from '../../../../services/site-service';
import { TeamService } from '../../../../services/team-service';
import { Team } from 'scheduler-models/scheduler/teams';
import { Item } from '../../../../general/list/list.model';
import { ConfirmationDialog } from '../../../../general/confirmation-dialog/confirmation-dialog';
import { Router } from '@angular/router';

interface OutageData {
  system: string;
  enclave: string;
  outageDate: Date;
  outageNumber: number;
  capability: string;
  outageMinutes: number;
  subsystem: string;
  serena: string;
  majorarea: string;
  missionOutage: boolean;
  problem: string;
  fixaction: string;
}

@Component({
  selector: 'app-metrics-ground-outage-edit-editor',
  imports: [
    FormField,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatCheckboxModule,
    MatButtonModule
  ],
  templateUrl: './metrics-ground-outage-edit-editor.html',
  styleUrl: './metrics-ground-outage-edit-editor.scss',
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
export class MetricsGroundOutageEditEditor {
  private _outageid: string = '';
  @Input()
  get outageid(): string {
    return this._outageid;
  }
  set outageid(id: string) {
    this._outageid = id;
    this.setOutage();
  }
  team = signal<string>('');
  site = signal<string>('');
  outageModel = signal<OutageData>({
    system: '',
    enclave: '',
    outageDate: new Date(),
    outageNumber: 0,
    capability: '',
    outageMinutes: 0,
    missionOutage: false,
    subsystem: '',
    serena: '',
    majorarea: '',
    problem: '',
    fixaction: ''
  });
  outageForm = form(this.outageModel, (s) => {
    disabled(s.system);
    disabled(s.enclave);
    disabled(s.outageDate);
    min(s.outageNumber, 1, {message: 'minimum value of 1'});
    required(s.capability);
    min(s.outageMinutes, 1, {message: 'minimum value of 1'});
    required(s.serena);
    required(s.problem);
    required(s.fixaction);
  });
  enclaves = signal<string[]>([]);

  constructor(
    private authService: AuthService,
    private siteService: SiteService,
    private teamService: TeamService,
    public metricsService: MetricsService,
    private dialog: MatDialog,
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

  setOutage() {
    this.metricsService.getOutage(this.outageid).subscribe({
      next: (res) => {
        const iOutage = res.body as IOutage;
        if (iOutage) {
          const outage = new Outage(iOutage);
          this.outageForm.system().value.set(outage.groundSystem);
          this.outageForm.enclave().value.set(outage.classification);
          this.outageForm.outageDate().value.set(new Date(outage.outageDate));
          this.outageForm.outageNumber().value.set(outage.outageNumber);
          const capability = (outage.capability) ? outage.capability : 'PMC'
          this.outageForm.capability().value.set(capability);
          this.outageForm.outageMinutes().value.set(outage.outageMinutes);
          this.outageForm.missionOutage().value.set(outage.missionOutage);
          this.outageForm.subsystem().value.set(outage.subSystem);
          this.outageForm.serena().value.set(outage.referenceId);
          this.outageForm.majorarea().value.set(outage.majorSystem);
          this.outageForm.problem().value.set(outage.problem);
          if (outage.fixAction) {
            this.outageForm.fixaction().value.set(outage.fixAction);
          } else {
            this.outageForm.fixaction().value.set('');
          }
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

  update(field: string) {
    let useField = field;
    let value = '';
    switch (field.toLowerCase()) {
      case "system":
        value = this.outageForm.system().value();
        break;
      case "enclave":
        value = this.outageForm.enclave().value();
        break;
      case "outagedate":
      case "date":
        const date = new Date(this.outageForm.outageDate().value());
        value = `${date.getUTCFullYear()}-`;
        if (date.getUTCMonth() < 9) {
          value += '0';
        }
        value += `${date.getUTCMonth()+1}-`;
        if (date.getUTCDate() < 10) {
          value += '0';
        }
        value += `${date.getUTCDate()}`;
        break;
      case "number":
      case "outagenumber":
        value = `${this.outageForm.outageNumber().value()}`;
        break;
      case "capability":
        value = this.outageForm.capability().value();
        break;
      case "time":
      case "outageminutes":
        useField = 'minutes';
        value = `${this.outageForm.outageMinutes().value()}`;
        break;
      case "mission":
      case "missionoutage":
        value = `${this.outageForm.missionOutage().value()}`;
        break;
      case "subsystem":
        value = this.outageForm.subsystem().value();
        break;
      case "serena":
      case "reference":
        value = this.outageForm.serena().value();
        break;
      case "majorarea":
      case "majorsystem":
        useField = "major";
        value = this.outageForm.majorarea().value();
        break;
      case "problem":
        value = this.outageForm.problem().value();
        break;
      case "fixaction":
        value = this.outageForm.fixaction().value();
        break;
      default:
        useField = '';
        this.authService.statusMessage.set(`Unknown field in update: ${field}`);
    }
    if (useField !== '') {
      this.metricsService.updateOutage(this.outageid, useField, value).subscribe({
        next: (res) => {
          if (useField.toLowerCase() === 'system' || useField.toLowerCase() === 'enclave'
            || useField.toLowerCase() === 'outagedate'
            || useField.toLowerCase() === 'date'
            || useField.toLowerCase() === 'capability') {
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
  }

  onDelete() {
    const dialogRef = this.dialog.open(ConfirmationDialog, {
      data: {
        title: 'Metrics Outage Delete Confirmation',
        message: 'Are you sure you want to delete this outage?',
        negativeButtonTitle: 'No',
        affirmativeButtonTitle: 'Yes'
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.toLowerCase() === 'yes') {
        this.metricsService.deleteOutage(this.outageid).subscribe({
          next: (res) => {
            const end = new Date();
            const start = new Date(end.getTime() - (365 * 24 * 3600000));
            this.metricsService.getOutages(this.team(), this.site(), start, end).subscribe({
              next: (r) => {
                this.metricsService.selectedOutageID.set('new');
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
                this.router.navigate(['/metrics/ground/new']);
              },
              error: err => {
                if (err instanceof HttpErrorResponse) {
                  if (err.status >= 400 && err.status < 500) {
                    this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
                  }
                }
              }
            });     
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
    });
  }
}
