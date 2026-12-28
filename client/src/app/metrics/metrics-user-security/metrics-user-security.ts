import { Component, Input, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IUser, SecurityQuestion, User } from 'scheduler-models/users';
import { AuthService } from '../../services/auth-service';
import { EmployeeService } from '../../services/employee-service';
import { SiteService } from '../../services/site-service';
import { TeamService } from '../../services/team-service';
import { PasswordStrengthValidator } from '../../models/validators/password-strength-validator.directive';
import { MustMatchValidator } from '../../models/validators/must-match-validator.directive';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { HttpErrorResponse } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { Team } from 'scheduler-models/scheduler/teams';

@Component({
  selector: 'app-metrics-user-security',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    ReactiveFormsModule,
    MatCardModule
  ],
  templateUrl: './metrics-user-security.html',
  styleUrl: './metrics-user-security.scss',
})
export class MetricsUserSecurity {
  profileForm: FormGroup;
  questionForm: FormGroup;
  questions: SecurityQuestion[];
  minimumLengthStyle = signal<string>('background-color: red;');
  minimumLowerStyle = signal<string>('background-color: red;');
  minimumUpperStyle = signal<string>('background-color: red;');
  minimumNumberStyle = signal<string>('background-color: red;');
  minimumSpecialStyle = signal<string>('background-color: red;');
  mustMatchStyle = signal<string>('background-color: red;');
  passwordValid = signal<boolean>(false);
  user = signal<string>('');

  constructor(
    private authService: AuthService,
    private teamService: TeamService,
    private builder: FormBuilder
  ) {
    this.profileForm = this.builder.group({
      password: ['', [Validators.required, new PasswordStrengthValidator()]],
      password2: ['', [Validators.required, new MustMatchValidator()]],
    });
    this.questionForm = this.builder.group({
      question1: ['', [Validators.required]],
      answer1: '',
      question2: ['', [Validators.required]],
      answer2: '',
      question3: ['', [Validators.required]],
      answer3: ''
    });
    this.questions = this.teamService.getQuestions();
    if (this.user() === '') {
      const iUser = this.authService.getUser();
      if (iUser) {
        const user = new User(iUser);
        this.user.set(user.id);
      }
    }
  }

  setEmployee() {
    if (this.user() !== '') {
      let found = false;
      const iUser = this.authService.getUser();
      if (iUser) {
        const user = new User(iUser);
        if (user.id === this.user()) {
          found = true;
          user.questions.sort((a,b) => a.compareTo(b));
          user.questions.forEach(quest => {
            switch (quest.id) {
              case 1:
                this.questionForm.get('question1')?.setValue(quest.question);
                if (quest.answer !== '') {
                  this.questionForm.get('answer1')?.setValue('ANSWERED')
                } else {
                  this.questionForm.get('answer1')?.setValue('');
                }
                break;
              case 2:
                this.questionForm.get('question2')?.setValue(quest.question);
                if (quest.answer !== '') {
                  this.questionForm.get('answer2')?.setValue('ANSWERED')
                } else {
                  this.questionForm.get('answer2')?.setValue('');
                }
                break;
              case 3:
                this.questionForm.get('question3')?.setValue(quest.question);
                if (quest.answer !== '') {
                  this.questionForm.get('answer3')?.setValue('ANSWERED')
                } else {
                  this.questionForm.get('answer3')?.setValue('');
                }
                break;
            }
          });
        }
      }
      if (!found) {
        const team = this.teamService.getTeam();
        if (team) {
          let found = false;
          team.sites.forEach(site => {
            if (!found && site.employees) {
              site.employees.forEach(emp => {
                if (!found && emp.id === this.user()) {
                  found = true;
                  if (emp.user && emp.user.questions) {
                    emp.user.questions.sort((a,b) => a.compareTo(b));
                    emp.user.questions.forEach(quest => {
                      switch (quest.id) {
                        case 1:
                          this.questionForm.get('question1')?.setValue(quest.question);
                          if (quest.answer !== '') {
                            this.questionForm.get('answer1')?.setValue('ANSWERED')
                          } else {
                            this.questionForm.get('answer1')?.setValue('');
                          }
                          break;
                        case 2:
                          this.questionForm.get('question2')?.setValue(quest.question);
                          if (quest.answer !== '') {
                            this.questionForm.get('answer2')?.setValue('ANSWERED')
                          } else {
                            this.questionForm.get('answer2')?.setValue('');
                          }
                          break;
                        case 3:
                          this.questionForm.get('question3')?.setValue(quest.question);
                          if (quest.answer !== '') {
                            this.questionForm.get('answer3')?.setValue('ANSWERED')
                          } else {
                            this.questionForm.get('answer3')?.setValue('');
                          }
                          break;
                      }
                    });
                  }
                }
              });
            }
          });
        }
      }
    }
  }

  checkPasswords() {
    const passwd1 = this.profileForm.get('password')?.value;
    const passwd2 = this.profileForm.get('password2')?.value;
    const hasMinimum = (passwd1.length >= 10);
    let upper = 0;
    let lower = 0;
    let numeric = 0;
    let special = 0;
    let upperRE = new RegExp("[A-Z]");
    let lowerRE = new RegExp("[a-z]");
    let numericRE = new RegExp("[0-9]");
    let password = passwd1;
    for (var i=0; i < password.length; i++) {
        let ch = password.substring(i, i+1);
        if (upperRE.test(ch)) {
            upper++;
        } else if (lowerRE.test(ch)) {
            lower++;
        } else if (numericRE.test(ch)) {
            numeric++;
        } else {
            special++;
        }
    }
    if (hasMinimum) {
      this.minimumLengthStyle.set('background-color: green;');
    } else {
      this.minimumLengthStyle.set('background-color: red;');
    }
    if (lower > 1) {
      this.minimumLowerStyle.set('background-color: green;');
    } else {
      this.minimumLowerStyle.set('background-color: red;');
    }
    if (upper > 1) {
      this.minimumUpperStyle.set('background-color: green;');
    } else {
      this.minimumUpperStyle.set('background-color: red;');
    }
    if (numeric > 1) {
      this.minimumNumberStyle.set('background-color: green;');
    } else {
      this.minimumNumberStyle.set('background-color: red;');
    }
    if (special > 1) {
      this.minimumSpecialStyle.set('background-color: green;');
    } else {
      this.minimumSpecialStyle.set('background-color: red;');
    }
    if (passwd1.length > 0 && passwd1 === passwd2) {
      this.mustMatchStyle.set('background-color: green;');
    } else {
      this.mustMatchStyle.set('background-color: red;');
    }
    this.passwordValid.set(hasMinimum && lower > 1 && upper > 1 && numeric > 1 
      && passwd1 === passwd2);
  }

  changePassword() {
    let value = this.profileForm.get('password')?.value;
    if (value !== '') {
      this.authService.updateUser(this.user(), 'password', value).subscribe({
        next: (res) => {
          // no action here.
        },
        error: err => {
          console.log(err);
          if (err instanceof HttpErrorResponse) {
            if (err.status >= 400 && err.status < 500) {
              this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
            }
          }
        }
      });
    }
  }

  updateSecurityQuestion(field: string, id: number) {
    let value = '';
    let subid: number | undefined;
    let subfield: string | undefined;
    if (field.substring(0,1).toLowerCase() === 'q') {
      subfield = 'question';
      subid = id;
      field = `question${id}`;
      value = this.questionForm.get(field)?.value;
      field = 'securityquestion';
    } else {
      subfield = 'answer';
      subid = id;
      field = `answer${id}`;
      value = this.questionForm.controls[field].value;
      field = 'securityquestion';
    }
    this.authService.updateUser(this.user(), field, value, subid, subfield).subscribe({
      next: (res) => {
        const iUser = res.body as IUser;
        if (iUser) {
          const user = new User(iUser);
          const iTeam = this.teamService.getTeam();
          if (iTeam) {
            const team = new Team(iTeam);
            let found = false;
            team.sites.forEach((site, s) => {
              if (!found && site.id.toLowerCase() === user.site.toLowerCase()) {
                if (site.employees) {
                  site.employees.forEach((emp, e) => {
                    if (!found && emp.id === user.id) {
                      emp.user = user;
                      site.employees![e] = emp;
                      team.sites[s] = site;
                      found = true;
                    }
                  });
                }
              }
            });
          }
        }
      },
      error: err => {
        console.log(err);
        if (err instanceof HttpErrorResponse) {
          if (err.status >= 400 && err.status < 500) {
            this.authService.statusMessage.set(`${err.status} - ${err.error.message}`)
          }
        }
      }
    });
  }
}
