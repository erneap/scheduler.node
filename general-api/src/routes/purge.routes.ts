import { Request, Response, Router } from "express";
import { auth } from '../middleware/authorization.middleware';
import { PurgeRequest } from "scheduler-models/general";
import { collections, mdbConnection, postLogEntry } from "scheduler-services";
import { Employee, IEmployee } from "scheduler-models/scheduler/employees";
import { ObjectId } from "mongodb";
import { PoolConnection } from "mariadb";
import { IUser, User } from "scheduler-models/users";

const router = Router();
export default router;

router.post('/purge', auth, async(req: Request, res: Response) => {
  let conn: PoolConnection | undefined;
  try {
    const data = req.body as PurgeRequest;
    const purgeDate = new Date(data.purgeDate);

    // start purge with employees who have leaves and leave requests before the purge
    // date
    if (collections.employees) {
      const empCursor = collections.employees.find<IEmployee>({});
      const empArray = await empCursor.toArray();
      const empPromises = empArray.map(async(iEmp) => {
        const emp = new Employee(iEmp);
        // check each leave to be before the purge date
        emp.leaves.sort((a,b) => a.compareTo(b));
        for (let i=emp.leaves.length - 1; i >= 0; i--) {
          if (emp.leaves[i].leavedate.getTime() < purgeDate.getTime()) {
            emp.leaves.splice(i, 1);
          }
        }

        // check each leave request based on end date less that purge date
        emp.requests.sort((a,b) => a.compareTo(b));
        for (let i=emp.requests.length - 1; i >= 0; i--) {
          if (emp.requests[i].enddate.getTime() < purgeDate.getTime()) {
            emp.requests.splice(i, 1);
          }
        }

        // update the employee in the database
        if (collections.employees) {
          const query = { _id: new ObjectId(emp.id)};
          await collections.employees?.replaceOne(query, emp);
        }
      });
      await Promise.allSettled(empPromises);
    }

    let purgeString = `${purgeDate.getFullYear()}-`;
    if (purgeDate.getMonth() < 9) {
      purgeString += '0';
    }
    purgeString += `${purgeDate.getMonth()+1}-`;
    if (purgeDate.getDate() < 10) {
      purgeString += '0';
    }
    purgeString += `${purgeDate.getDate()}`;

    // next remove any employee work that is before the purge date.  This is a single
    // sequel call.
    if (mdbConnection.pool) {
      conn = await mdbConnection.pool.getConnection();
      const sql = `DELETE FROM employeeWork WHERE dateworked < '${purgeString}';`;
      await conn?.query(sql);
    }

    // next remove missions before the purge date
    if (collections.missions) {
      const query = {missionDate:{$lt:purgeDate}};
      await collections.missions.deleteMany(query);
    }

    // then remove outages before the purge date
    if (collections.outages) {
      const query = {outageDate:{$lt:purgeDate}};
      await collections.outages.deleteMany(query);
    }

    // lastly, create a log entry for the purge in the general log
    if (collections.users) {
      const uQuery = {_id: new ObjectId(data.user)};
      const iuser = await collections.users.findOne<IUser>(uQuery);
      if (iuser) {
        const user = new User(iuser);
        const msg = `PURGE COMPLETE: A purge of data was completed for purge date: `
          + `${purgeString} of employee leave, leave requests and work, mission and `
          + `ground outage data.  Purge completed by: ${user.getFullName()}.`;
        await postLogEntry('general', msg);
      }
    }

    res.status(200).json({'message': 'purge complete'});
  } catch (err) {
    const error = err as Error;
    await postLogEntry('general', `purge: Post: Error: ${error.message}`);
    res.status(400).json({'message': error.message});
  } finally {
    if (conn) conn.release();
  }
});