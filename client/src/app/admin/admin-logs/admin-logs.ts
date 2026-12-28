import { Component, signal } from '@angular/core';
import { LogService } from '../../services/log.service';
import { Item } from '../../general/list/list.model';
import { AuthService } from '../../services/auth-service';
import { HttpErrorResponse } from '@angular/common/http';
import { ILog, Log, LogEntry, LogList } from 'scheduler-models/general';
import { List } from '../../general/list/list';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { form, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { AdminLogsEntry } from './admin-logs-entry/admin-logs-entry';

interface LogData {
  start: Date,
  end: Date,
}

@Component({
  selector: 'app-admin-logs',
  imports: [
    List,
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    AdminLogsEntry
  ],
  templateUrl: './admin-logs.html',
  styleUrl: './admin-logs.scss',
  providers: [
    { provide: MAT_MOMENT_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } },
    {
        provide: DateAdapter,
        useClass: MomentDateAdapter,
        deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS]
    },
    { provide: MAT_DATE_FORMATS, useValue: MAT_MOMENT_DATE_FORMATS },
  ]
})
export class AdminLogs {
  applications = signal<Item[]>([]);
  selectedApplication = signal<string>('authentication');
  logModel = signal<LogData>({
    start: new Date(),
    end: new Date(),
  });
  logForm = form(this.logModel);
  logentries = signal<LogEntry[]>([]);

  constructor(
    private authService: AuthService,
    private logService: LogService
  ) {
    this.getApplications();
  }

  getApplications() {
    this.logService.getAllApplications().subscribe({
      next: (res) => {
        const list: Item[] = [];
        const entries: LogEntry[] = [];
        const llist = res.body as LogList;
        llist.logs.forEach(log => {
          list.push({id: log.name, value: log.name});
          if (log.name.toLowerCase() === this.selectedApplication().toLowerCase()) {
            log.entries.forEach(e => {
              entries.push(new LogEntry(e));
            });
            entries.sort((a,b) => b.compareTo(a));
            this.logentries.set(entries);
          }
        });
        this.applications.set(list);

      },
      error: (err) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    });
  }

  selectApplication(id: string) {
    this.selectedApplication.set(id);
    this.getLogEntries();
  }

  onSubmit() {
    this.getLogEntries();
  }

  getViewerStyle(): string {
    const height = window.innerHeight - 300;
    const width = 720;
    let answer = `height: ${height}px;width: ${width}px;`;
    return answer;
  }

  getLogEntries() {
    this.logService.getLogEntries(this.selectedApplication(), this.logForm.start().value(),
      this.logForm.end().value()).subscribe({
      next: (res) => {
        const list: LogEntry[] = [];
        const iLog = res.body as ILog;
        if (iLog) {
          const log = new Log(iLog);
          log.entries.forEach(entry => {
            list.push(new LogEntry(entry));
          });
          list.sort((a,b) => b.compareTo(a));
        }
        this.logentries.set(list);
      },
      error: (err) => {
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    });
  }
}
