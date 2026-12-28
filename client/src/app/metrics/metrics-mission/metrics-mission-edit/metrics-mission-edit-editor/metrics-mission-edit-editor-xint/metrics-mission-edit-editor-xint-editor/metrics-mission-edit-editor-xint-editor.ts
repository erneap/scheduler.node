import { Component, Input, signal } from '@angular/core';
import { form, FormField, max, min } from '@angular/forms/signals';
import { IMission, Mission } from 'scheduler-models/metrics';
import { AuthService } from '../../../../../../services/auth-service';
import { MetricsService } from '../../../../../../services/metrics.service';
import { GeneralTypes } from 'scheduler-models/metrics/systemdata';
import { HttpErrorResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

interface XIntData {
  sensor: string;
  kitnumber: string;
  finalcode: number;
  premission: string;
  scheduled: string;
  execution: string;
  postmission: string;
  additional: string;
  sensoroutage: number;
  partialHB: number;
  partialLB: number;
  groundoutage: number;
  comments: string;
}

@Component({
  selector: 'app-metrics-mission-edit-editor-xint-editor',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './metrics-mission-edit-editor-xint-editor.html',
  styleUrl: './metrics-mission-edit-editor-xint-editor.scss',
})
export class MetricsMissionEditEditorXintEditor {
  private _msn: Mission = new Mission()
  @Input()
  get mission(): Mission {
    return this._msn;
  }
  set mission(msn: IMission) {
    this._msn = new Mission(msn);
    this.setMissionSensor();
  }
  xintModel = signal<XIntData>({
    sensor: 'PME12',
    kitnumber: '',
    finalcode: 1,
    premission: '0:00',
    scheduled: '0:00',
    execution: '0:00',
    postmission: '0:00',
    additional: '0:00',
    sensoroutage: 0,
    partialHB: 0,
    partialLB: 0,
    groundoutage: 0,
    comments: '',
  });
  xintForm = form(this.xintModel, s => {
    min(s.finalcode, 1);
    max(s.finalcode, 9);
  });

  constructor(
    private authService: AuthService,
    private metricsService: MetricsService
  ) {

  }

  setMissionSensor() {
    this.xintForm.sensor().value.set('PME12');
    this.xintForm.kitnumber().value.set('');
    this.xintForm.finalcode().value.set(1);
    this.xintForm.premission().value.set('0:00');
    this.xintForm.scheduled().value.set('0:00');
    this.xintForm.execution().value.set('0:00');
    this.xintForm.postmission().value.set('0:00');
    this.xintForm.additional().value.set('0:00');
    this.xintForm.sensoroutage().value.set(0);
    this.xintForm.groundoutage().value.set(0);
    this.xintForm.partialHB().value.set(0);
    this.xintForm.partialLB().value.set(0);
    this.xintForm.comments().value.set('');
    this.mission.sensors.forEach(sen => {
      if (sen.sensorType === GeneralTypes.XINT) {
        this.xintForm.sensor().value.set(sen.sensorID.toLowerCase());
        this.xintForm.kitnumber().value.set(sen.kitNumber);
        this.xintForm.finalcode().value.set(sen.finalCode);
        this.xintForm.premission().value.set(this.convertMinutesToHours(
          sen.preflightMinutes));
        this.xintForm.scheduled().value.set(this.convertMinutesToHours(
          sen.scheduledMinutes));
        this.xintForm.execution().value.set(this.convertMinutesToHours(
          sen.executedMinutes));
        this.xintForm.postmission().value.set(this.convertMinutesToHours(
          sen.postflightMinutes));
        this.xintForm.additional().value.set(this.convertMinutesToHours(
          sen.additionalMinutes));
        this.xintForm.sensoroutage().value.set(sen.sensorOutage.totalOutageMinutes);
        this.xintForm.partialHB().value.set(sen.sensorOutage.partialHBOutageMinutes);
        this.xintForm.partialLB().value.set(sen.sensorOutage.partialLBOutageMinutes);
        this.xintForm.groundoutage().value.set(sen.groundOutage);
        this.xintForm.comments().value.set(sen.comments);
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
    let sensorid = this.xintForm.sensor().value();
    let value = '';
    switch (field.toLowerCase()) {
      case 'sensor':
        useField = 'changesensor';
        value = this.xintForm.sensor().value();
        sensorid = '';
        break;
      case "kitnumber":
        value = this.xintForm.kitnumber().value();
        break;
      case 'finalcode':
        value = `${this.xintForm.finalcode().value()}`;
        break;
      case "premission":
        value = `${this.convertHoursToMinutes(this.xintForm.premission().value())}`;
        break;
      case "scheduled":
        value = `${this.convertHoursToMinutes(this.xintForm.scheduled().value())}`;
        break;
      case "executed":
        value = `${this.convertHoursToMinutes(this.xintForm.execution().value())}`;
        break;
      case "postmission":
        value = `${this.convertHoursToMinutes(this.xintForm.postmission().value())}`;
        break;
      case "additional":
        value = `${this.convertHoursToMinutes(this.xintForm.additional().value())}`;
        break;
      case "sensoroutage":
        value = `${this.xintForm.sensoroutage().value()}`;
        break;
      case "partialhb":
        value = `${this.xintForm.partialHB().value()}`;
        break;
      case "partiallb":
        value = `${this.xintForm.partialLB().value()}`;
        break;
      case "groundoutage":
        useField = 'ground';
        value = `${this.xintForm.groundoutage().value()}`;
        break;
      case "comments":
        value = this.xintForm.comments().value();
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
