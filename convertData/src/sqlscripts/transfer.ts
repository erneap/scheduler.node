import { collections, mdbConnection } from "scheduler-services";
import { collections2, connectToDB2 } from "../mongoconnect2";
import { PoolConnection } from "mariadb/*";
import { IUser, SecurityQuestion, User } from "scheduler-models/users";
import { ITeam } from "scheduler-models/scheduler/teams";
import { Employee, IEmployee, IWorkRecord, WorkRecord } from "scheduler-models/scheduler/employees";
import { IMission, IOutage } from "scheduler-models/metrics";
import { ObjectId } from "mongodb";

class UserSecurityQuestions {
  id: string;
  questions: SecurityQuestion[];

  constructor(id: string, questions: SecurityQuestion[]) {
    this.id = id;
    this.questions = [];
    questions.forEach(q => {
      this.questions.push(new SecurityQuestion(q));
    })
  }
}

export class DataTransfer {

  userQuestions: Map<string, UserSecurityQuestions> = new Map<string, UserSecurityQuestions>();
  
  async connect() {
    await connectToDB2();
  }

  async getUserSecurityQuestions() {
    this.userQuestions = new Map<string, UserSecurityQuestions>();
    if (collections.users) {
      const userCursor = collections.users.find<IUser>({});
      const userArray = await userCursor.toArray();
      userArray.forEach(iuser => {
        const user = new User(iuser);
        if (user.questions && user.questions.length > 0) {
          const userQuestions = new UserSecurityQuestions(user.id, user.questions);
          this.userQuestions.set(user.id, userQuestions);
        }
      });
    }
  }

  async clearCollections() {
    // first clear the new mongo services collections
    if (collections.users) {
      await collections.users.deleteMany({});
    }
    if (collections.employees) {
      await collections.employees.deleteMany({});
    }
    if (collections.employees2) {
      await collections.employees2.drop();
    }
    if (collections.teams) {
      await collections.teams.deleteMany({})
    }
    if (collections.work) {
      await collections.work.drop();
    }
    if (collections.notifications) {
      await collections.notifications.drop();
    }
    if (collections.help) {
      await collections.help.drop();
    }
    if (collections.missions) {
      await collections.missions.deleteMany({});
    }
    if (collections.outages) {
      await collections.outages.deleteMany({});
    }

    // then, delete the new mariadb server's tables and/or empty them
    let conn: PoolConnection | undefined;
    try {
      if (mdbConnection.pool) {
        conn = await mdbConnection.pool.getConnection();
        let sql = "DROP TABLE IF EXISTS employees;";
        await conn.query(sql);
        sql = "DROP TABLE IF EXISTS employeeWork;";
        await conn.query(sql);
        sql = "DROP TABLE IF EXISTS teams;";
        await conn.query(sql);
        sql = "DROP TABLE IF EXISTS users;";
        await conn.query(sql);
        sql = "CREATE TABLE employeeWork ("
          + "id bigint AUTO_INCREMENT PRIMARY KEY, "
          + "employeeID varchar(25) NOT NULL, "
          + "dateworked DATE NOT NULL, "
          + "chargenumber varchar(20) NOT NULL, "
          + "extension varchar(20) NOT NULL, "
          + "paycode smallint DEFAULT 1, "
          + "modtime tinyint DEFAULT 0, "
          + "hours float NOT NULL);";
        await conn.query(sql);
      }
    } catch (err) {
      console.log(err);
    } finally {
      if (conn) conn.release();
    }
  }

  async transfer() {
    const defaultTeam = '64dad6b14952737d1eb2193f';
    const defaultSite = 'dgsc';
    // transfer users
    if (collections2.users) {
      const usrCursor = collections2.users.find<IUser>({});
      const usrArray = await usrCursor.toArray();
      const usrPromises = usrArray.map(async(usr) => {
        const user = new User(usr);
        if (collections.users) {
          user.team = defaultTeam;
          user.site = defaultSite;
          if (this.userQuestions.has(user.id)) {
            const uQuestions = this.userQuestions.get(user.id);
            if (uQuestions) {
              user.questions = [];
              uQuestions.questions.forEach(q => {
                user.questions!.push(new SecurityQuestion(q));
              });
            }
          }
          user._id = new ObjectId(user.id);
          await collections.users.insertOne(user);
        }
      });
      await Promise.allSettled(usrPromises);
    }

    // transfer teams
    if (collections2.teams) {
      const tmCursor = collections2.teams.find<ITeam>({});
      const tmArray = await tmCursor.toArray();
      const tmPromises = tmArray.map(async(tm) => {
        if (collections.teams) {
          await collections.teams.insertOne(tm);
        }
      });
      await Promise.allSettled(tmPromises);
    }

    // transfer employees
    if (collections2.employees) {
      const empCursor = collections2.employees.find<IEmployee>({});
      const empArray = await empCursor.toArray();
      const empPromises = empArray.map(async(iemp) => {
        const emp = new Employee(iemp);
        // ensure all dates are UTC midnight, except dates that record an actual time
        // like leave request's request date.
        // So for each assignment variation, leaves, leave requests
        // Assignments date settings
        if (emp.assignments) {
          emp.assignments.forEach((asgmt, a) => {
            let date = new Date(asgmt.startDate);
            asgmt.startDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 
              date.getUTCDate()));
            date = new Date(asgmt.endDate);
            asgmt.endDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 
              date.getUTCDate()));
            if (asgmt.rotationdate) {
              date = new Date(asgmt.rotationdate);
              asgmt.rotationdate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 
                date.getUTCDate()));
            }
            emp.assignments[a] = asgmt;
          });
        }
        // Variations date settings
        if (emp.variations) {
          emp.variations.forEach((vari, v) => {
            let date = new Date(vari.startdate);
            vari.startdate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 
              date.getUTCDate()));
            date = new Date(vari.enddate);
            vari.enddate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 
              date.getUTCDate()));
            emp.variations[v] = vari;
          });
        }

        // employee leaves dates
        if (emp.leaves) {
          emp.leaves.forEach((lv, l) => {
            let date = new Date(lv.leavedate);
            lv.leavedate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(),
              date.getUTCDate()));
            emp.leaves[l] = lv;
          })
        }

        // employee leave request contain dates in both the primary object and its 
        // requested days.
        if (emp.requests) {
          emp.requests.forEach((req, r) => {
            let date = new Date(req.startdate);
            req.startdate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(),
              date.getUTCDate()));
            date = new Date(req.enddate);
            req.enddate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(),
              date.getUTCDate()));
            if (req.requesteddays) {
              req.requesteddays.forEach((rd, d) => {
                date = new Date(rd.leavedate);
                rd.leavedate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(),
                  date.getUTCDate()));
                req.requesteddays[d] = rd;
              });
            }
            emp.requests[r] = req;
          });
        }
        if (collections.users) {
          const query = { _id: new ObjectId(emp.id)}
          const iuser = await collections.users.findOne<IUser>(query);
          if (iuser) {
            const user = new User(iuser);
            user.team = emp.team.toString();
            user.site = emp.site;
            if (emp.emails && emp.emails.length > 0) {
              emp.emails.forEach(em => {
                let found = false;
                user.additionalEmails.forEach(aem => {
                  if (em.toLowerCase() === aem.toLowerCase()) {
                    found = true;
                  }
                });
                if (!found) {
                  user.addAdditionalEmail(em);
                }
              });
            }
            await collections.users.replaceOne(query, user);
          }
        }
        if (collections.employees) {
          emp.email = undefined;
          emp.emails = undefined;
          emp.name = undefined;
          emp.user = undefined;
          emp.work = undefined;
          await collections.employees.insertOne(emp);
        }
      })
    }

    // transfer work
    const workRecords: WorkRecord[] = [];
    if (collections2.work) {
      const workCursor = collections2.work.find<IWorkRecord>({});
      const workResults = await workCursor.toArray();
      workResults.forEach(wr => {
        workRecords.push(new WorkRecord(wr));
      });
    }
    let conn: PoolConnection | undefined;
    try {
      if (mdbConnection.pool) {
        conn = await mdbConnection.pool?.getConnection();
        const workRecordPromises = workRecords.map(async(wr) => {
          if (wr.work) {
            const workPromises = wr.work.map(async(wk) => {
              const sql = "INSERT INTO employeeWork (employeeID, dateworked, chargenumber, "
                + "extension, paycode, modtime, hours) VALUES (?, ?, ?, ?, ?, ?, ?);";
              const wkVals = [wr.empID, wk.dateworked, wk.chargenumber, wk.extension,
                wk.paycode, wk.modtime, wk.hours ];
              await conn?.query(sql, wkVals);
            });
            await Promise.allSettled(workPromises);
          }
        });
        await Promise.allSettled(workRecordPromises);
      }
    } catch (err) {
      console.log(err);
    } finally {
      if (conn) conn.release();
    }

    // transfer missions
    if (collections2.missions) {
      const msnCursor = collections2.missions.find<IMission>({});
      const msnArray = await msnCursor.toArray();
      const msnPromises = msnArray.map(async(msn) => {
        if (collections.missions) {
          msn.team = defaultTeam;
          msn.site = defaultSite;
          await collections.missions.insertOne(msn);
        }
      });
      await Promise.allSettled(msnPromises);
    }

    // transfer outages
    if (collections2.outages) {
      const outCursor = collections2.outages.find<IOutage>({});
      const outArray = await outCursor.toArray();
      const outPromises = outArray.map(async(out) => {
        if (collections.outages) {
          out.team = defaultTeam;
          out.site = defaultSite;
          await collections.outages.insertOne(out);
        }
      });
      await Promise.allSettled(outPromises);
    }
  }
}