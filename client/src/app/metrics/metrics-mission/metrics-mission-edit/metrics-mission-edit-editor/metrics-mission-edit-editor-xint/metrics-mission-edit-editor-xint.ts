import { Component, computed } from '@angular/core';
import { MetricsService } from '../../../../../services/metrics.service';
import { MetricsMissionEditEditorXintEditor } from './metrics-mission-edit-editor-xint-editor/metrics-mission-edit-editor-xint-editor';

@Component({
  selector: 'app-metrics-mission-edit-editor-xint',
  imports: [
    MetricsMissionEditEditorXintEditor
  ],
  templateUrl: './metrics-mission-edit-editor-xint.html',
  styleUrl: './metrics-mission-edit-editor-xint.scss',
})
export class MetricsMissionEditEditorXint {
  mission = computed(() => this.metricsService.selectedMission());

  constructor(
    private metricsService: MetricsService
  ) {}
}