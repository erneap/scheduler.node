import { EmployeeName, IEmployeeName, IVariation, Variation } from "scheduler-models/scheduler/employees";
import { IUser, User } from "scheduler-models/users";

export class MidShift {
  public name: User;
  public mid: Variation;

  constructor(name: IUser, mid: IVariation) {
    this.name = new User();
    if (name) {
      this.name = new User(name);
    }
    this.mid = new Variation();
    if (mid) {
      this.mid = new Variation(mid);
    }
  }

  compareTo(other?: MidShift): number {
    if (other) {
      if (this.mid.startdate.getTime() === other.mid.startdate.getTime()) {
        if (this.mid.enddate.getTime() === other.mid.enddate.getTime()) {
          if (this.name.lastName.toLowerCase() === other.name.lastName.toLowerCase()) {
            if (this.name.firstName.toLowerCase() === other.name.firstName.toLowerCase()) {
              if (this.name.middleName && other.name.middleName) {
                return (this.name.middleName.toLowerCase() < other.name.middleName.toLowerCase()) 
                  ? -1 : 1;
              } else if (this.name.middleName) {
                return 1;
              } else {
                return -1;
              }
            }
            return (this.name.firstName.toLowerCase() < other.name.firstName.toLowerCase())
              ? -1 : 1;
          }
          return (this.name.lastName.toLowerCase() < other.name.lastName.toLowerCase())
            ? -1 : 1;
        }
        return (this.mid.enddate.getTime() < other.mid.enddate.getTime()) ? -1 : 1;
      }
      return (this.mid.startdate.getTime() < other.mid.startdate.getTime()) ? -1 : 1;
    }
    return -1;
  }

  getDaysOff(): string {
    const weekdays: boolean[] = [ false, false, false, false, false, false, false ];
    const days = [ "Su", "Mo", "Tu", "We", "Th", "Fr", "Sa" ];
    for (let i=0; i < this.mid.schedule.workdays.length; i++) {
      const day = i % 7;
      if (this.mid.schedule.workdays[i].code !== '') {
        weekdays[day] = true;
      }
    }
    let answer = "";
    weekdays.forEach((dy, d) => {
      if (!dy) {
        if (answer !== '') {
          answer += ',';
        }
        answer += days[d];
      }
    });
    return answer;
  }
}