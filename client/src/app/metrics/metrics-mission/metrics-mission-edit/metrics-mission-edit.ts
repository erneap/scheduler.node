import { Component, computed } from '@angular/core';
import { MetricsService } from '../../../services/metrics.service';
import { MetricsMissionEditEditor } from './metrics-mission-edit-editor/metrics-mission-edit-editor';

@Component({
  selector: 'app-metrics-mission-edit',
  imports: [
    MetricsMissionEditEditor
  ],
  templateUrl: './metrics-mission-edit.html',
  styleUrl: './metrics-mission-edit.scss',
})
export class MetricsMissionEdit {
  mission = computed(() => this.metricsService.selectedMissionID());
  constructor(
    private metricsService: MetricsService
  ) {}
}
