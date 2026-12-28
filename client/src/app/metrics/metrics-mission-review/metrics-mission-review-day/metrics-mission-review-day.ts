import { Component, input } from '@angular/core';
import { MissionDay } from '../metrics-mission-review.models';
import { MetricsMissionReviewDayMission } from './metrics-mission-review-day-mission/metrics-mission-review-day-mission';

@Component({
  selector: 'app-metrics-mission-review-day',
  imports: [
    MetricsMissionReviewDayMission
  ],
  templateUrl: './metrics-mission-review-day.html',
  styleUrl: './metrics-mission-review-day.scss',
})
export class MetricsMissionReviewDay {
  day = input<MissionDay>(new MissionDay());
  formatter = Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  });
}
