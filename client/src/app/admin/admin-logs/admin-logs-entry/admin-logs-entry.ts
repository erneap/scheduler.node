import { Component, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LogEntry } from 'scheduler-models/general';

@Component({
  selector: 'app-admin-logs-entry',
  imports: [],
  templateUrl: './admin-logs-entry.html',
  styleUrl: './admin-logs-entry.scss',
})
export class AdminLogsEntry {
  entry = input<LogEntry>(new LogEntry());

  getClasses(field: string): string {
    let answer = 'flexlayout row ';
    if (field === 'message') {
      answer += 'topleft flexwrap entry ';
    } else {
      answer += 'center date '
    }
    if (this.entry().entry.toLowerCase().includes('error')) {
      answer += 'error';
    } else if (this.entry().entry.toLowerCase().includes('deleted')
      || this.entry().entry.toLowerCase().includes('purge complete')) {
      answer += 'warning';
    } else {
      answer += 'white';
    }
    return answer;
  } 

  getDate(date: Date) {
    date = new Date(date);
    const formatter = Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    });
    return formatter.format(date);
  }
}
