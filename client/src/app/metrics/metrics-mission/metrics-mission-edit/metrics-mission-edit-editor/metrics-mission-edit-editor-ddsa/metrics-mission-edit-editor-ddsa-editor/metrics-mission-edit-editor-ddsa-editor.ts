import { Component, Input, signal } from '@angular/core';
import { form, FormField, max, min } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { IMission, Mission } from 'scheduler-models/metrics';
import { AuthService } from '../../../../../../services/auth-service';
import { MetricsService } from '../../../../../../services/metrics.service';
import { GeneralTypes } from 'scheduler-models/metrics/systemdata';
import { HttpErrorResponse } from '@angular/common/http';

interface DdsaData {
  sensor: string;
  kitnumber: string;
  finalcode: number;
  tower: string;
  premission: string;
  scheduled: string;
  execution: string;
  postmission: string;
  additional: string;
  sensoroutage: number;
  groundoutage: number;
  comments: string;
}

@Component({
  selector: 'app-metrics-mission-edit-editor-ddsa-editor',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './metrics-mission-edit-editor-ddsa-editor.html',
  styleUrl: './metrics-mission-edit-editor-ddsa-editor.scss',
})
export class MetricsMissionEditEditorDdsaEditor {
  private _msn: Mission = new Mission()
  @Input()
  get mission(): Mission {
    return this._msn;
  }
  set mission(msn: IMission) {
    this._msn = new Mission(msn);
    this.setMissionSensor();
  }

  ddsaModel = signal<DdsaData>({
    sensor: 'PME9',
    kitnumber: '',
    finalcode: 1,
    tower: '1',
    premission: '0:00',
    scheduled: '0:00',
    execution: '0:00',
    postmission: '0:00',
    additional: '0:00',
    sensoroutage: 0,
    groundoutage: 0,
    comments: ''
  });
  ddsaForm = form(this.ddsaModel, (s) => {
    min(s.finalcode, 1);
    max(s.finalcode, 9);
  });
  
  constructor(
    private authService: AuthService,
    private metricsService: MetricsService
  ) { }

  setMissionSensor() {
    this.ddsaForm.sensor().value.set('PME9');
    this.ddsaForm.kitnumber().value.set('');
    this.ddsaForm.finalcode().value.set(1);
    this.ddsaForm.tower().value.set('1');
    this.ddsaForm.premission().value.set('0:00');
    this.ddsaForm.scheduled().value.set('0:00');
    this.ddsaForm.execution().value.set('0:00');
    this.ddsaForm.postmission().value.set('0:00');
    this.ddsaForm.additional().value.set('0:00');
    this.ddsaForm.sensoroutage().value.set(0);
    this.ddsaForm.groundoutage().value.set(0);
    this.ddsaForm.comments().value.set('');
    this.mission.sensors.forEach(sen => {
      if (sen.sensorType === GeneralTypes.MIST) {
        this.ddsaForm.sensor().value.set(sen.sensorID)
        this.ddsaForm.kitnumber().value.set(sen.kitNumber);
        this.ddsaForm.finalcode().value.set(sen.finalCode);
        this.ddsaForm.tower().value.set(`${sen.towerID}`);
        this.ddsaForm.premission().value.set(this.convertMinutesToHours(sen.preflightMinutes));
        this.ddsaForm.scheduled().value.set(this.convertMinutesToHours(sen.scheduledMinutes));
        this.ddsaForm.execution().value.set(this.convertMinutesToHours(sen.executedMinutes));
        this.ddsaForm.postmission().value.set(this.convertMinutesToHours(sen.postflightMinutes));
        this.ddsaForm.additional().value.set(this.convertMinutesToHours(sen.additionalMinutes));
        this.ddsaForm.sensoroutage().value.set(sen.sensorOutage.totalOutageMinutes);
        this.ddsaForm.groundoutage().value.set(sen.groundOutage);
        this.ddsaForm.comments().value.set(sen.comments);
      }
    });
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
    let sensorid = this.ddsaForm.sensor().value();
    let value = '';
    switch (field.toLowerCase()) {
      case 'sensor':
        useField = 'changesensor';
        value = this.ddsaForm.sensor().value();
        sensorid = '';
        break;
      case "kitnumber":
        value = this.ddsaForm.kitnumber().value();
        break;
      case 'finalcode':
        value = `${this.ddsaForm.finalcode().value()}`;
        break;
      case 'tower':
        value = this.ddsaForm.tower().value();
        break;
      case "premission":
        value = `${this.convertHoursToMinutes(this.ddsaForm.premission().value())}`;
        break;
      case "scheduled":
        value = `${this.convertHoursToMinutes(this.ddsaForm.scheduled().value())}`;
        break;
      case "executed":
        value = `${this.convertHoursToMinutes(this.ddsaForm.execution().value())}`;
        break;
      case "postmission":
        value = `${this.convertHoursToMinutes(this.ddsaForm.postmission().value())}`;
        break;
      case "additional":
        value = `${this.convertHoursToMinutes(this.ddsaForm.additional().value())}`;
        break;
      case "sensoroutage":
        value = `${this.ddsaForm.sensoroutage().value()}`;
        break;
      case "groundoutage":
        useField = 'ground';
        value = `${this.ddsaForm.groundoutage().value()}`;
        break;
      case "comments":
        value = this.ddsaForm.comments().value();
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
