import { Component, Input, output, signal } from '@angular/core';
import { IMission, Mission } from 'scheduler-models/metrics';
import { Item } from '../../../../../../general/list/list.model';
import { AuthService } from '../../../../../../services/auth-service';
import { MetricsService } from '../../../../../../services/metrics.service';
import { form, FormField, max, min } from '@angular/forms/signals';
import { GeneralTypes, SystemInfo } from 'scheduler-models/metrics/systemdata';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { HttpErrorResponse } from '@angular/common/http';

interface GeoIntData {
  sensor: string;
  kitnumber: string;
  finalcode: number;
  premission: string;
  scheduled: string;
  execution: string;
  postmission: string;
  additional: string;
  sensoroutage: number;
  groundoutage: number;
  aps: boolean;
  apsplus: boolean;
  comments: string;
}

@Component({
  selector: 'app-metrics-mission-edit-editor-geoint-editor',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './metrics-mission-edit-editor-geoint-editor.html',
  styleUrl: './metrics-mission-edit-editor-geoint-editor.scss',
})
export class MetricsMissionEditEditorGeointEditor {
  private _msn: Mission = new Mission()
  @Input()
  get mission(): Mission {
    return this._msn;
  }
  set mission(msn: IMission) {
    this._msn = new Mission(msn);
    this.setMissionSensor();
  }
  possibleSensors = signal<Item[]>([]);
  geointModel = signal<GeoIntData>({
    sensor: '',
    kitnumber: '',
    finalcode: 1,
    premission: '0:00',
    scheduled: '0:00',
    execution: '0:00',
    postmission: '0:00',
    additional: '0:00',
    sensoroutage: 0,
    groundoutage: 0,
    aps: true,
    apsplus: true,
    comments: '',
  });
  geointForm = form(this.geointModel, s => {
    min(s.finalcode, 1);
    max(s.finalcode, 9);
  });

  constructor(
    private authService: AuthService,
    private metricsService: MetricsService
  ) {

  }

  setMissionSensor() {
    this.geointForm.sensor().value.set('');
    this.geointForm.kitnumber().value.set('');
    this.geointForm.finalcode().value.set(1);
    this.geointForm.premission().value.set('0:00');
    this.geointForm.scheduled().value.set('0:00');
    this.geointForm.execution().value.set('0:00');
    this.geointForm.postmission().value.set('0:00');
    this.geointForm.additional().value.set('0:00');
    this.geointForm.sensoroutage().value.set(0);
    this.geointForm.groundoutage().value.set(0);
    this.geointForm.aps().value.set(false);
    this.geointForm.apsplus().value.set(false);
    this.geointForm.comments().value.set('');
    this.mission.sensors.forEach(sen => {
      if (sen.sensorType === GeneralTypes.GEOINT) {
        this.geointForm.sensor().value.set(sen.sensorID.toLowerCase());
        this.geointForm.kitnumber().value.set(sen.kitNumber);
        this.geointForm.finalcode().value.set(sen.finalCode);
        this.geointForm.premission().value.set(this.convertMinutesToHours(
          sen.preflightMinutes));
        this.geointForm.scheduled().value.set(this.convertMinutesToHours(
          sen.scheduledMinutes));
        this.geointForm.execution().value.set(this.convertMinutesToHours(
          sen.executedMinutes));
        this.geointForm.postmission().value.set(this.convertMinutesToHours(
          sen.postflightMinutes));
        this.geointForm.additional().value.set(this.convertMinutesToHours(
          sen.additionalMinutes));
        this.geointForm.sensoroutage().value.set(sen.sensorOutage.totalOutageMinutes);
        this.geointForm.groundoutage().value.set(sen.groundOutage);
        if (sen.equipment) {
          sen.equipment.forEach(e => {
            if (e.toLowerCase() === 'aps') {
              this.geointForm.aps().value.set(true);
            }
            if (e.toLowerCase() === 'aps+') {
              this.geointForm.apsplus().value.set(true);
            }
          });
        }
        this.geointForm.comments().value.set(sen.comments);
      }
    });
    const iSystem = this.metricsService.getSystemInfo()
    const list: Item[] = [];
    if (iSystem) {
      const systemInfo = new SystemInfo(iSystem);
      if (systemInfo.platforms) {
        systemInfo.platforms.forEach(plat => {
          if (plat.id.toLowerCase() === this.mission.platformID.toLowerCase()) {
            const exploitation = this.mission.exploitation.toLowerCase();
            plat.sensors.forEach(sen => {
              if (sen.generalType === GeneralTypes.GEOINT) {
                if (sen.exploitations) {
                  sen.exploitations.forEach(exp => {
                    if (exp.exploitation.toLowerCase().includes(exploitation)) {
                      list.push({id: sen.id.toLowerCase(), value: sen.id.toUpperCase()});
                    }
                  });
                } else {
                  list.push({id: sen.id.toLowerCase(), value: sen.id.toUpperCase()});
                }
              }
            });
          }
        });
      }
    }
    this.possibleSensors.set(list);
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

  update(field: string) {
    let useField = field;
    let sensorid = this.geointForm.sensor().value();
    let value = '';
    switch (field.toLowerCase()) {
      case 'sensor':
        useField = 'changesensor';
        value = this.geointForm.sensor().value();
        sensorid = '';
        break;
      case "kitnumber":
        value = this.geointForm.kitnumber().value();
        break;
      case 'finalcode':
        value = `${this.geointForm.finalcode().value()}`;
        break;
      case "premission":
        value = `${this.convertHoursToMinutes(this.geointForm.premission().value())}`;
        break;
      case "scheduled":
        value = `${this.convertHoursToMinutes(this.geointForm.scheduled().value())}`;
        break;
      case "executed":
        value = `${this.convertHoursToMinutes(this.geointForm.execution().value())}`;
        break;
      case "postmission":
        value = `${this.convertHoursToMinutes(this.geointForm.postmission().value())}`;
        break;
      case "additional":
        value = `${this.convertHoursToMinutes(this.geointForm.additional().value())}`;
        break;
      case "sensoroutage":
        value = `${this.geointForm.sensoroutage().value()}`;
        break;
      case "groundoutage":
        useField = 'ground';
        value = `${this.geointForm.groundoutage().value()}`;
        break;
      case "aps":
        value = (this.geointForm.aps().value()) ? 'true' : 'false';
        break;
      case "apsplus":
        value = (this.geointForm.apsplus().value()) ? 'true' : 'false';
        break;
      case "comments":
        value = this.geointForm.comments().value();
        break;
      default: 
        useField = '';
        break;
    }
    if (useField !== '') {
      this.metricsService.updateMission(this.mission.id, useField, value, sensorid)
        .subscribe({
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
}
