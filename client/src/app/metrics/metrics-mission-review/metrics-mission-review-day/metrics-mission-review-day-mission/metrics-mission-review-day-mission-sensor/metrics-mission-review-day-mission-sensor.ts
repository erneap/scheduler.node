import { Component, input } from '@angular/core';
import { MissionSensor } from 'scheduler-models/metrics';

@Component({
  selector: 'app-metrics-mission-review-day-mission-sensor',
  imports: [],
  templateUrl: './metrics-mission-review-day-mission-sensor.html',
  styleUrl: './metrics-mission-review-day-mission-sensor.scss',
})
export class MetricsMissionReviewDayMissionSensor {
  sensor = input<MissionSensor>(new MissionSensor());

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

  executionPercent(): string {
    const executed = this.sensor().executedMinutes;
    if (executed > 0) {
      const outage = this.sensor().sensorOutage.totalOutageMinutes;
      const pct = ((executed - outage) / executed) * 100;
      return pct.toFixed(1);
    } else {
      return '0.0';
    }
  }
}
