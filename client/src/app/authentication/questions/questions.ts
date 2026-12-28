import { Component, signal } from '@angular/core';
import { AuthService } from '../../services/auth-service';
import { TeamService } from '../../services/team-service';
import { form, FormField, required } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { IUser, SecurityQuestion, User } from 'scheduler-models/users';
import { Team } from 'scheduler-models/scheduler/teams';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

interface QuestionData {
  question1: string;
  answer1: string;
  question2: string;
  answer2: string;
  question3: string;
  answer3: string;
}

@Component({
  selector: 'app-questions',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatCardModule
  ],
  templateUrl: './questions.html',
  styleUrl: './questions.scss',
})
export class Questions {
  questionModel = signal<QuestionData>({
    question1: '',
    question2: '',
    question3: '',
    answer1: '',
    answer2: '',
    answer3: ''
  });
  questionForm = form(this.questionModel, s => {
    required(s.question1);
    required(s.answer1);
    required(s.question2);
    required(s.answer2);
    required(s.question3);
    required(s.answer3);
  });
  user = signal<string>('');
  questions: SecurityQuestion[];
  complete = signal<boolean>(false);

  constructor(
    private authService: AuthService,
    private teamService: TeamService,
    private router: Router
  ) {
    this.questions = this.teamService.getQuestions();
    const iuser = this.authService.getUser();
    this.setUser(iuser);
  }

  setUser(iuser?: IUser) {
    if (iuser) {
      const user = new User(iuser);
      this.user.set(user.id);
      if (user.questions) {
        user.questions.forEach(q => {
          switch (q.id) {
            case 1:
              this.questionForm.question1().value.set(q.question);
              this.questionForm.answer1().value.set(q.answer);
              break;
            case 2:
              this.questionForm.question2().value.set(q.question);
              this.questionForm.answer2().value.set(q.answer);
              break;
            case 3:
              this.questionForm.question3().value.set(q.question);
              this.questionForm.answer3().value.set(q.answer);
              break;
          }
        });
      }
      if (this.isComplete()) {
        this.authService.showMenu.set(true);
        if (user.hasPermission('scheduler', 'employee')) {
          this.router.navigate(['/employee/schedule']);
        } else {
          this.router.navigate(['/metrics/mission']);
        }
      }
    }
  }

  isComplete() {
    return (this.questionForm.question1().value() !== ''
      && this.questionForm.answer1().value() !== ''
      && this.questionForm.question2().value() !== ''
      && this.questionForm.answer2().value() !== ''
      && this.questionForm.question3().value() !== ''
      && this.questionForm.answer3().value() !== '');
  }

  updateSecurityQuestion(field: string) {
    let value = '';
    let subid: number | undefined;
    let subfield: string | undefined;
    switch (field.toLowerCase()) {
      case "question1":
        subfield = 'question';
        subid = 1;
        field = 'securityquestion';
        value = this.questionForm.question1().value();
        break;
      case "answer1":
        subfield = 'answer';
        subid = 1;
        field = 'securityquestion';
        value = this.questionForm.answer1().value();
        break;
      case "question2":
        subfield = 'question';
        subid = 2;
        field = 'securityquestion';
        value = this.questionForm.question2().value();
        break;
      case "answer2":
        subfield = 'answer';
        subid = 2;
        field = 'securityquestion';
        value = this.questionForm.answer3().value();
        break;
      case "question3":
        subfield = 'question';
        subid = 3;
        field = 'securityquestion';
        value = this.questionForm.question3().value();
        break;
      case "answer3":
        subfield = 'answer';
        subid = 3;
        field = 'securityquestion';
        value = this.questionForm.answer3().value();
        break;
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
          if (this.isComplete()) {
            this.authService.showMenu.set(true);
            if (user.hasPermission('scheduler', 'employee')) {
              this.router.navigate(['/employee/schedule']);
            } else {
              this.router.navigate(['/metrics/mission']);
            }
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
