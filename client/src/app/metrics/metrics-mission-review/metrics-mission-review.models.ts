import { IMission, Mission } from "scheduler-models/metrics";

export interface IMissionDay {
  date: Date;
  missions: IMission[];
}

export class MissionDay implements IMissionDay {
  public date: Date;
  public missions: Mission[];

  constructor(day?: IMissionDay) {
    this.date = (day) ? new Date(day.date): new Date(0);
    this.missions = [];
    if (day && day.missions.length > 0) {
      day.missions.forEach(msn => {
        this.missions.push(new Mission(msn));
      });
      this.missions.sort((a,b) => a.compareTo(b));
    }
  }

  compareTo(other?: MissionDay): number {
    if (other) {
      return (this.date.getTime() < other.date.getTime()) ? -1 : 1;
    }
    return -1;
  }

  addMission(msn: IMission) {
    this.missions.push(new Mission(msn));
    this.missions.sort((a,b) => a.compareTo(b));
  }
}