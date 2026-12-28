import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS, MAT_MOMENT_DATE_FORMATS, MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AdminService } from '../../services/admin-service';
import { AuthService } from '../../services/auth-service';
import { User } from 'scheduler-models/users';
import { HttpErrorResponse } from '@angular/common/http';
import { Message } from 'scheduler-models/general';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialog } from '../../general/confirmation-dialog/confirmation-dialog';

interface PurgeData {
  purgeDate: Date;
}

@Component({
  selector: 'app-admin-purge',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule
  ],
  templateUrl: './admin-purge.html',
  styleUrl: './admin-purge.scss',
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
export class AdminPurge {
  purgeComplete = signal<boolean>(false);
  purgeModel = signal<PurgeData>({
    purgeDate: new Date(),
  });
  purgeForm = form(this.purgeModel, (s) => {
    required(s.purgeDate);
  });

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private dialog: MatDialog
  ) {
    const now = new Date();
    const purge = new Date(Date.UTC(now.getFullYear() - 2, 0, 1));
    this.purgeForm.purgeDate().value.set(purge);
  }

  purgeData() {
    this.purgeComplete.set(false);
    const dialogRef = this.dialog.open(ConfirmationDialog, {
      data: {
        title: 'Purge Confirmation',
        message: 'Are you sure you want to purge all the data before the date given?',
        negativeButtonTitle: 'No',
        affirmativeButtonTitle: 'Yes'
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.toLowerCase() === 'yes') {
        const iuser = this.authService.getUser();
        if (iuser) {
          const user = new User(iuser);
          this.adminService.purgeData(user.id, this.purgeForm.purgeDate().value()).subscribe({
            next: (res) => {
              const msg = res.body as Message;
              if (msg.message.toLowerCase().includes('complete')) {
                this.purgeComplete.set(true);
              }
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
    });
  }
}
