import AdmZip from "adm-zip";
import { ReportRequest } from "scheduler-models/general";
import { Employee, IEmployee, IWorkRecord, Work, WorkRecord } from "scheduler-models/scheduler/employees";
import { Workcode } from "scheduler-models/scheduler/labor";
import { Site } from "scheduler-models/scheduler/sites";
import { Holiday } from "scheduler-models/scheduler/teams/company";
import { BuildInitial } from "scheduler-services";

/**
 * This report formatter will be used by the application to compile the site's Certificate
 * of service reports into a single zip file to be passed/downloaded for use.
 */
export class CofSReports {
  private site: Site = new Site();
  private workcodes: Map<string, Workcode> = new Map<string, Workcode>();
  private holidays: Holiday[] = [];
  private employees: Employee[] = [];

  async create(data: ReportRequest): Promise<AdmZip> {
    const zip = new AdmZip();
    let start = new Date();
    if (data.startDate) {
      start = new Date(data.startDate);
    }
    const startDate = new Date(Date.UTC(start.getFullYear(), start.getMonth(), 1));
    const endDate = new Date(Date.UTC(start.getFullYear(), start.getMonth() + 1, 1));
    
    try {
      if (data.userid && data.siteid) {
        const buildInitial = new BuildInitial(data.userid);
        const initial = await buildInitial.build()
        if (initial.team && initial.team.workcodes) {
          initial.team.workcodes.forEach(wc => {
            this.workcodes.set(wc.id, new Workcode(wc));
          });
          initial.team.sites.forEach(iSite => {
            if (data.siteid && iSite.id.toLowerCase() === data.siteid.toLowerCase()) {
              this.site = new Site(iSite);
            }
          })
        }
        
        // determine the lastworked date for the report
        const employees: Employee[] = [];
        if (initial.site && initial.site.employees) {
          initial.site.employees.forEach(iEmp => {
            const emp = new Employee(iEmp);
            if (emp.isActive(startDate)) {
              employees.push(emp);
            }
          });
          employees.sort((a,b) => a.compareTo(b));
        }
        this.employees = employees;
      }

      const cofsPromises = 
        this.site.cofs.map( async cofs => {
        if (cofs.use(startDate, endDate)) {
          const file = cofs.create(startDate, endDate, this.workcodes, this.employees);
          await zip.addFile(file.name, Buffer.from(await file.arrayBuffer()))
        }
      });
      await Promise.allSettled(cofsPromises);
    } catch (error) {
      console.log(error);
    }
    return zip;
  }
    
  /**
   * This method will control all pulling of the database information in a more or less
   * synchronized way, based on team, site, company, and a start and end dates.  It will
   * throw an error if the team and site identifier is not provided.
   * @param userid The string value (or undefined) for the requesting user identifer. 
   * @param companyid The string value (or undefined) for any associated company identifier.
   * @param siteid The string value (or undefined) for the site identifier.
   */
  async getAllDatabaseInfo(userid: string, siteid: string): Promise<void> {
    console.log(`${userid} - ${siteid}`);
    try {
      const builder = new BuildInitial(userid);
      const initial = await builder.build();
      if (initial.team) {
        this.workcodes = new Map<string, Workcode>();
        this.holidays = [];
        initial.team.workcodes.forEach(wc => {
          this.workcodes.set(wc.id, new Workcode(wc));
        });

        if (initial.site && siteid 
          && initial.site.id.toLowerCase() === siteid.toLowerCase()) {
          this.site = new Site(initial.site);
        } else {
          initial.team.sites.forEach(site => {
            if (site.id.toLowerCase() === siteid.toLowerCase()) {
              this.site = new Site(site);
            }
          });
        }

        this.employees = [];
        if (this.site.employees) {
          this.site.employees.forEach(emp => {
            this.employees.push(new Employee(emp));
          });
          this.employees.sort((a,b) => a.compareTo(b));
        }
        console.log(this.employees.length);
      }
    } catch (error) {
      console.log(error)
    }
  }
}