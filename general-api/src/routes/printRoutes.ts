import { Request, Response, Router } from "express";
import { ObjectId } from "mongodb";
import { IUser, User } from 'scheduler-models/users';
import { ChargeStatusReport, CofSReports, EnterpriseSchedule, LeaveReport, ScheduleReport } 
  from "../reports/scheduler";
import { DrawSummary, MissionSummary } from "../reports/metrics";
import { MidShiftReport } from "../reports/scheduler/midShiftReport";
import { ModTimeReport } from "../reports/scheduler/modtimeReport";
import { collections, postLogEntry } from "scheduler-services";
import { ReportRequest } from "scheduler-models/general";
import { auth } from "../middleware/authorization.middleware";
const router = Router();

router.post('/report', auth, async(req: Request, res: Response) => {
  // there are two general types of reports, metrics and scheduler.  Metrics reports can 
  // distinguished by containing 'summary' in the report type.  all others are scheduler
  // type
  try {
    var report;
    let rptname = '';
    let contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const data = req.body as ReportRequest;
    // all excel report need the requesting user to be identified, if possible
    let user = new User();
    let id = ''
    if ((req as any).user) {
      id = (req as any).user as string
    } else if (data.userid) {
      id = data.userid;
    }
    const userQuery = { _id: new ObjectId(id)};
    if (collections.users) {
      const iUser = await collections.users.findOne<IUser>(userQuery);
      if (iUser) {
        user = new User(iUser);
      }
    }
    if (data.reportType.toLowerCase() !== '') {
      const formatter = new Intl.DateTimeFormat('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: '2-digit'
      });
      const now = new Date();
      // now produce the workbooks or zip files from the data provided
      switch (data.reportType.toLowerCase()) {
        case "siteschedule":
        case "schedule":
          report = new ScheduleReport();
          rptname = `schedule-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
        case "leave":
        case "ptoholiday":
          report = new LeaveReport();
          rptname = `leaves-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
        case "enterprise":
          report = new EnterpriseSchedule();
          rptname = `enterprise-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
        case "chargenumber":
          report = new ChargeStatusReport();
          rptname = `chargenumbers-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
        case "cofs":
          const cofs = new CofSReports();
          const output = await cofs.create(data);
          rptname = `cofs-${data.siteid}-${convertDate(now)}.zip`;
          const buffer = output.toBuffer();
          contentType = 'application/zip';
          res.set({
            'Content-Description': 'File Transfer',
            'Content-Disposition': `attachment; filename=${rptname}`,
            'Content-Type': contentType
          });
          res.status(200).send(buffer);
          return;
        case "msnsummary":
        case "mission summary":
          report = new MissionSummary();
          rptname = `msnsummary-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
        case "draw":
        case "drawsummary":
        case "draw summary":
          report = new DrawSummary();
          rptname = `drawsummary-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
        case "mids":
        case "midshift":
          report = new MidShiftReport();
          rptname = `midshifts-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
        case "mods":
        case "modreport":
          report = new ModTimeReport();
          rptname = `modreport-${data.siteid}-${convertDate(now)}.xlsx`;
          break;
      }
    }
    if (report) {
      const workbook = await report.create(user, data);
      const buffer = await workbook.xlsx.writeBuffer();
      res.set({'Content-Description': 'File Transfer',
        'Content-Disposition': `attachment; filename=${rptname}`,
        'Content-Type': contentType});
      res.status(200).send(buffer);
    } else {
      throw new Error(`No Report created: ${data.reportType}`);
    }
  } catch (err: any) {
    const error = err as Error;
    await postLogEntry('general', `report: Post: Error: ${error.message}`);
    res.status(400).json({'message': error.message});
  }
});

function convertDate(date: Date): string {
    date = new Date(date);
    let answer = `${date.getFullYear()}-`;
    if (date.getMonth() < 9) {
      answer += '0';
    }
    answer += `${date.getMonth() + 1}-`;
    if (date.getDate() < 10) {
      answer += '0';
    }
    answer += `${date.getDate()}`;
    return answer;
  }

export default router;