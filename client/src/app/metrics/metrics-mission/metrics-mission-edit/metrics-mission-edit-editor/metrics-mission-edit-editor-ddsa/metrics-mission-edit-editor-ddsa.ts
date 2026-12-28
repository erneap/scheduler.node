import { Component, computed } from '@angular/core';
import { MetricsService } from '../../../../../services/metrics.service';
import { MetricsMissionEditEditorDdsaEditor } from './metrics-mission-edit-editor-ddsa-editor/metrics-mission-edit-editor-ddsa-editor';

@Component({
  selector: 'app-metrics-mission-edit-editor-ddsa',
  imports: [
    MetricsMissionEditEditorDdsaEditor
  ],
  templateUrl: './metrics-mission-edit-editor-ddsa.html',
  styleUrl: './metrics-mission-edit-editor-ddsa.scss',
})
export class MetricsMissionEditEditorDdsa {
  mission = computed(() => this.metricsService.selectedMission());

  constructor(
    private metricsService: MetricsService
  ) {}
}
