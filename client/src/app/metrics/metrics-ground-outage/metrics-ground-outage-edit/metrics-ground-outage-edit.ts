import { Component, computed } from '@angular/core';
import { MetricsGroundOutageEditEditor } from './metrics-ground-outage-edit-editor/metrics-ground-outage-edit-editor';
import { MetricsService } from '../../../services/metrics.service';

@Component({
  selector: 'app-metrics-ground-outage-edit',
  imports: [
    MetricsGroundOutageEditEditor
  ],
  templateUrl: './metrics-ground-outage-edit.html',
  styleUrl: './metrics-ground-outage-edit.scss',
})
export class MetricsGroundOutageEdit {
  outage = computed(() => this.metricsService.selectedOutageID());
  
  constructor(
    private metricsService: MetricsService
  ) {}
}
