import { Component, input } from '@angular/core';
import { Mission } from 'scheduler-models/metrics';
import { MetricsMissionReviewDayMissionSensor } from './metrics-mission-review-day-mission-sensor/metrics-mission-review-day-mission-sensor';

@Component({
  selector: 'app-metrics-mission-review-day-mission',
  imports: [
    MetricsMissionReviewDayMissionSensor
  ],
  templateUrl: './metrics-mission-review-day-mission.html',
  styleUrl: './metrics-mission-review-day-mission.scss',
})
export class MetricsMissionReviewDayMission {
  mission = input<Mission>(new Mission());

  getComment(): string {
    let answer = '';
    if (this.mission().cancelled) {
      answer = 'Msn Cancelled';
    } else if (this.mission().aborted) {
      answer = 'Msn Aborted';
    } else if (this.mission().indefDelay) {
      answer = 'Msn Indef Delay';
    }
    if (this.mission().comments) {
      if (answer !== '') {
        answer += ', ';
      }
      answer += this.mission().comments;
    }
    return answer;
  }
}
