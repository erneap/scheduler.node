import { Component, computed, output } from '@angular/core';
import { MetricsService } from '../../../../../services/metrics.service';
import { MetricsMissionEditEditorGeointEditor } from './metrics-mission-edit-editor-geoint-editor/metrics-mission-edit-editor-geoint-editor';
import { Mission } from 'scheduler-models/metrics';

@Component({
  selector: 'app-metrics-mission-edit-editor-geoint',
  imports: [
    MetricsMissionEditEditorGeointEditor
  ],
  templateUrl: './metrics-mission-edit-editor-geoint.html',
  styleUrl: './metrics-mission-edit-editor-geoint.scss',
})
export class MetricsMissionEditEditorGeoint {
  mission = computed(() => this.metricsService.selectedMission());

  constructor(
    private metricsService: MetricsService
  ) {}
}
