import { Component, Input, signal } from '@angular/core';
import { AuthService } from '../../../../services/auth-service';
import { MetricsService } from '../../../../services/metrics.service';
import { disabled, form, FormField, min, required } from '@angular/forms/signals';
import { IMission, Mission } from 'scheduler-models/metrics';
import { HttpErrorResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { Communication, GeneralTypes, ICommunication, IDCGS, SystemInfo } from 'scheduler-models/metrics/systemdata';
import { SiteService } from '../../../../services/site-service';
import { Router, RouterOutlet } from '@angular/router';
import { Item } from '../../../../general/list/list.model';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialog } from '../../../../general/confirmation-dialog/confirmation-dialog';

interface MissionData {
  missionDate: Date;
  platform: string;
  sortie: number;
  exploitation: string;
  tailNumber: string;
  communications: string;
  primaryDCGS: string;
  overlap: string;
  comments: string;
  execution: string;
}

@Component({
  selector: 'app-metrics-mission-edit-editor',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatSelectModule,
    MatButtonModule,
    RouterOutlet
  ],
  templateUrl: './metrics-mission-edit-editor.html',
  styleUrl: './metrics-mission-edit-editor.scss',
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
export class MetricsMissionEditEditor {
  private _msnid: string = '';
  @Input()
  get missionid(): string {
    return this._msnid;
  }
  set missionid(id: string) {
    this._msnid = id;
    this.setMission();
  }
  missionModel = signal<MissionData>({
    missionDate: new Date(),
    platform: '',
    sortie: 0,
    exploitation: 'primary',
    tailNumber: '',
    communications: 'los',
    primaryDCGS: '',
    overlap: '0:00',
    comments: '',
    execution: 'executed'
  });
  missionForm = form(this.missionModel, (s) => {
    disabled(s.missionDate);
    disabled(s.platform);
    required(s.sortie, {message: 'required'});
    min(s.sortie, 1, {message: 'must be greater than zero'});
    required(s.communications, {message: 'required'});
    required(s.primaryDCGS, {message: 'required'});
  });
  showTailNumber = signal<boolean>(false);
  sensorButtons = signal<Item[]>([]);

  constructor(
    private authService: AuthService,
    public metricsService: MetricsService,
    private siteService: SiteService,
    private router: Router,
    private dialog: MatDialog
  ) {  }

  setMission() {
    // set form data to default
    this.showTailNumber.set(false);
    this.metricsService.selectedMission.set(new Mission());
    this.missionForm.missionDate().value.set(new Date());
    this.missionForm.platform().value.set('');
    this.missionForm.sortie().value.set(0);
    this.missionForm.exploitation().value.set('primary');
    this.missionForm.tailNumber().value.set('');
    this.missionForm.communications().value.set('los');
    this.missionForm.primaryDCGS().value.set('');
    this.missionForm.overlap().value.set('0:00');
    this.missionForm.comments().value.set('');
    this.missionForm.execution().value.set('executed');
    // get the mission from the current mission list
    // then fill in the form data
    if (this.metricsService.selectedMissionID() !== 'new') {
      this.metricsService.getMission(this.metricsService.selectedMissionID()).subscribe({
        next: (res) => {
          const imsn = res.body as IMission;
          if (imsn) {
            const msn = new Mission(imsn);
            this.metricsService.selectedMission.set(new Mission(msn))
            this.missionForm.missionDate().value.set(new Date(msn.missionDate));
            this.missionForm.platform().value.set(msn.platformID);
            this.missionForm.sortie().value.set(msn.sortieID);
            this.missionForm.exploitation().value.set(msn.exploitation.toLowerCase());
            this.missionForm.tailNumber().value.set(msn.tailNumber);
            this.missionForm.communications().value.set(msn.communications.toLowerCase());
            this.missionForm.primaryDCGS().value.set(msn.primaryDCGS.toLowerCase());
            this.missionForm.overlap().value.set(this.convertMinutesToHours(
              msn.missionOverlap));
            this.missionForm.comments().value.set(msn.comments);
            let executed = 'executed';
            if (msn.cancelled) {
              executed = 'cancelled';
            } else if (msn.aborted) {
              executed = 'aborted';
            } else if (msn.indefDelay) {
              executed = 'indef';
            }
            this.missionForm.execution().value.set(executed);
            const isystem = this.metricsService.getSystemInfo();
            if (isystem) {
              const systeminfo = new SystemInfo(isystem);
              if (systeminfo.platforms) {
                systeminfo.platforms.forEach(plat => {
                  if (plat.id.toLowerCase() === msn.platformID.toLowerCase()) {
                    if (plat.sensors.length > 0) {
                      this.showTailNumber.set(plat.sensors[0].showTailNumber);
                      let geoint = false;
                      let xint = false;
                      let ddsa = false;
                      const exploit = this.missionForm.exploitation().value().toLowerCase();
                      plat.sensors.forEach(sen => {
                        let bExpSensor = false;
                        if (sen.exploitations) {
                          sen.exploitations.forEach(exp => {
                            if (exp.exploitation.toLowerCase().includes(exploit)) {
                              bExpSensor = true;
                            }
                          });
                        }
                        if (bExpSensor) {
                          switch (sen.generalType) {
                            case GeneralTypes.GEOINT:
                              geoint = true;
                              break;
                            case GeneralTypes.XINT:
                              xint = true;
                              break;
                            case GeneralTypes.MIST:
                              ddsa = true;
                              break;
                          }
                        }
                      });
                      const list: Item[] = [];
                      if (geoint) {
                        list.push({id: 'geoint', value: 'GEOINT'});
                      }
                      if (xint) {
                        list.push({id: 'xint', value: 'XINT'});
                      }
                      if (ddsa) {
                        list.push({id: 'ddsa', value: 'DDSA'});
                      }
                      this.sensorButtons.set(list);
                    }
                  }
                });
              }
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
  }

  convertMinutesToHours(value: number): string {
    let answer = '0:00';
    if (value > 0) {
      const hours = Math.floor(value/60);
      const minutes = value - (hours * 60);
      answer = `${hours}:`;
      if (minutes < 10) {
        answer += '0';
      }
      answer += `${minutes}`;
    }
    return answer;
  }

  convertHoursToMinutes(value: string): number {
    const parts = value.split(':');
    if (parts.length > 1) {
      return (Number(parts[0]) * 60) + Number(parts[1]);
    } else if (parts.length > 0) {
      return (Number(parts[0])*60);
    }
    return 0;
  }

  getErrorMessage(field: string): string {
    let answer = '';
    switch (field.toLowerCase()) {
      case "missiondate":
        if (this.missionForm.missionDate().invalid()) {
          this.missionForm.missionDate().errors().forEach(err => {
            if (answer !== '') {
              answer += ', ';
            }
            answer += `* ${err.message}`;
          })
        }
        break;
      case "platform":
        if (this.missionForm.platform().invalid()) {
          this.missionForm.platform().errors().forEach(err => {
            if (answer !== '') {
              answer += ', ';
            }
            answer += `* ${err.message}`;
          })
        }
        break;
      case "sortie":
        if (this.missionForm.sortie().invalid()) {
          this.missionForm.sortie().errors().forEach(err => {
            if (answer !== '') {
              answer += ', ';
            }
            answer += `* ${err.message}`;
          })
        }
        break;
      case "communications":
        if (this.missionForm.communications().invalid()) {
          this.missionForm.communications().errors().forEach(err => {
            if (answer !== '') {
              answer += ', ';
            }
            answer += `* ${err.message}`;
          })
        }
        break;
      case "primarydcgs":
        if (this.missionForm.primaryDCGS().invalid()) {
          this.missionForm.primaryDCGS().errors().forEach(err => {
            if (answer !== '') {
              answer += ', ';
            }
            answer += `* ${err.message}`;
          })
        }
        break;
    }
    return answer;
  }

  useCommunications(comm: ICommunication): boolean {
    const exploitation = this.missionForm.exploitation().value().toLowerCase();
    let answer = false;
    comm.exploitations.forEach(exp => {
      if (exp.toLowerCase() === exploitation) {
        answer = true;
      }
    });
    return answer;
  }

  useDCGS(dgcs: IDCGS): boolean {
    const exploitation = this.missionForm.exploitation().value().toLowerCase();
    let answer = (exploitation === 'federated');
    const ssite = this.siteService.getSite();
    if (ssite && !answer) {
      const tsite = `dgs${dgcs.id}`;
      if (exploitation === 'primary') {
        if (tsite.toLowerCase() === ssite.toLowerCase()) {
          answer = true;
        }
      } else {
        if (tsite.toLowerCase() !== ssite.toLowerCase()) {
          answer = true;
        }
      }
    }
    return answer;
  }

  update(field: string) {
    let useField = field;
    let value = '';
    switch (field.toLowerCase()) {
      case "sortie":
        value = `${this.missionForm.sortie().value()}`;
        break;
      case "exploitation":
        value = this.missionForm.exploitation().value();
        break;
      case "tailnumber":
        value = this.missionForm.tailNumber().value();
        break;
      case "communications":
        value = this.missionForm.communications().value();
        break;
      case "primarydcgs":
        value = this.missionForm.primaryDCGS().value();
        break;
      case "overlap":
        value = `${this.convertHoursToMinutes(this.missionForm.overlap().value())}`;
        break;
      case "execution":
        useField = 'isexecuted';
        value = this.missionForm.execution().value();
        break;
      default:
        useField = '';
        break;
    }
    if (useField !== '') {
      this.metricsService.updateMission(this.missionid, useField, value).subscribe({
        next: (res) => {
          const iMsn = res.body as IMission;
          if (iMsn) {
            const msn = new Mission(iMsn);
            this.metricsService.selectedMission.set(msn);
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

  sensor(sensor: string) {
    switch (sensor.toLowerCase()) {
      case 'geoint':
        this.router.navigate(['/metrics/mission/edit/geoint']);
        break;
      case 'xint':
        this.router.navigate(['/metrics/mission/edit/xint']);
        break;
      case 'ddsa':
        this.router.navigate(['/metrics/mission/edit/ddsa']);
        break;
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

  onDelete() {
    const dialogRef = this.dialog.open(ConfirmationDialog, {
      data: {
        title: 'Metrics Mission Delete Confirmation',
        message: 'Are you sure you want to delete this Mission?',
        negativeButtonTitle: 'No',
        affirmativeButtonTitle: 'Yes'
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.toLowerCase() === 'yes') {
        this.metricsService.deleteMission(this.metricsService.selectedMissionID()).subscribe({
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
            this.router.navigate(['/metrics/mission/new']);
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
    });
  }
}
