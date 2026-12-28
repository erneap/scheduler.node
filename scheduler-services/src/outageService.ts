import { Outage, IOutage } from "scheduler-models/metrics";
import { collections } from "./mongoconnect";
import { ObjectId } from "mongodb";
import { Message } from "scheduler-models/general";

export class OutageService {
  /**
   * This method will provide a list of outage (newest first) of all ground outages for 
   * a team/site
   * @param team The string value for the team identifier.
   * @param site The string value for the site identifier.
   * @returns A list of outages for a team/site.
   */
  async getAll(team: string, site: string): Promise<Outage[]> {
    const outages: Outage[] = [];
    if (collections.outages) {
      const query = { team: team, site: site }
      const outCursor = collections.outages.find<IOutage>(query);
      const outArray = await outCursor.toArray();
      outArray.forEach(iOut => {
        outages.push(new Outage(iOut));
      });
      outages.sort((a,b) => b.compareTo(a));
    } else {
      throw new Error('no outages collection');
    }
    return outages;
  }

  /**
   * This method will provide a list of outages (newest first) of all ground outage for
   * a team/site on a particular date.
   * @param team The string value for the team identifier.
   * @param site The string value for the site identifier.
   * @param date A start date for viewing the outages (one day)
   * @returns A list of outages for a team/site and date.
   */
  async getAllForDate(team: string, site: string, date: Date): Promise<Outage[]> {
    const outages: Outage[] = [];
    date = new Date(date);
    const endDate = new Date(date.getTime() + (24 * 3600000));
    if (collections.outages) {
      const query = { team: team, site: site, outageDate: {$gte: date, $lt: endDate} };
      const outCursor = collections.outages.find<IOutage>(query);
      const outArray = await outCursor.toArray();
      outArray.forEach(iOut => {
        outages.push(new Outage(iOut));
      });
      outages.sort((a,b) => b.compareTo(a));
    } else {
      throw new Error('no outages collection');
    }
    return outages;
  }

  /**
   * This method will provide a list of outage (newest first) of all ground outages for
   * a team/site in a particular week.
   * @param team The string value for the team identifier.
   * @param site The string value for the site identifier.
   * @param date A start date for viewing the outages (seven day)
   * @returns A list of outages for a team/site and week.
   */
  async getAllForWeek(team: string, site: string, date: Date): Promise<Outage[]> {
    const outages: Outage[] = [];
    date = new Date(date);
    const endDate = new Date(date.getTime() + (7 * 24 * 3600000));
    if (collections.outages) {
      const query = { team: team, site: site, outageDate: {$gte: date, $lt: endDate} };
      const outCursor = collections.outages.find<IOutage>(query);
      const outArray = await outCursor.toArray();
      outArray.forEach(iOut => {
        outages.push(new Outage(iOut));
      });
      outages.sort((a,b) => b.compareTo(a));
    } else {
      throw new Error('no outages collection');
    }
    return outages;
  }

  /**
   * This method will provide a list of outages (newest first) of all ground outage for
   * a team/site for a particular period
   * @param team The string value for the team identifier.
   * @param site The string value for the site identifier.
   * @param start The start date for the viewing period
   * @param end The end date for the viewing period.
   * @returns A list of outages for a team/site and week.
   */
  async getAllByPeriod(team: string, site: string, start: Date, end: Date): Promise<Outage[]> {
    const outages: Outage[] = [];
    start = new Date(start);
    end = new Date(end);
    if (collections.outages) {
      const query = { team: team, site: site, outageDate: {$gte: start, $lte: end} };
      const outCursor = collections.outages.find<IOutage>(query);
      const outArray = await outCursor.toArray();
      outArray.forEach(iOut => {
        outages.push(new Outage(iOut));
      });
      outages.sort((a,b) => b.compareTo(a));
    } else {
      throw new Error('no outages collection');
    }
    return outages;
  }

  /**
   * This method will provide a list of outages (newest first) of all ground outages for
   * a team/site and a particular system.
   * @param team The string value for the team identifier.
   * @param site The string value for the site identifier.
   * @param system The string value for the system to query for.
   * @returns A list of outages for a team/site and week.
   */
  async getAllBySystem(team: string, site: string, system: string): Promise<Outage[]> {
    const outages: Outage[] = [];
    if (collections.outages) {
      const query = { team: team, site: site, groundSystem: system };
      const outCursor = collections.outages.find<IOutage>(query);
      const outArray = await outCursor.toArray();
      outArray.forEach(iOut => {
        outages.push(new Outage(iOut));
      });
      outages.sort((a,b) => b.compareTo(a));
    } else {
      throw new Error('no outages collection');
    }
    return outages;
  }

  /**
   * This method will provide a single outage based on its identifier.
   * @param id The string value for the outage identifier.
   * @returns An outage object which corresponds to the identifier.
   */
  async getOutage(id: string): Promise<Outage> {
    if (collections.outages) {
      const query = { _id: new ObjectId(id) };
      const iOutage = await collections.outages.findOne<IOutage>(query);
      if (iOutage) {
        return new Outage(iOutage);
      } else {
        throw new Error('outage not found');
      }
    } else {
      throw new Error('no outages collection');
    }
  }

  /**
   * This method will create a new outage object with the data provided.
   * @param team The string value for the team identifier.
   * @param site The string value for the site identifier.
   * @param system The string value for the system associated with this outage.
   * @param enclave The string value for the system's associated classification enclave.
   * @param date The date object for the date of this outage.
   * @returns An outage object which corresponds to the information.
   */
  async createOutage(team: string, site: string, system: string, enclave: string, 
    date: Date): Promise<Outage> {
    const outage = new Outage();
    outage.team = team;
    outage.site = site;
    outage.groundSystem = system;
    outage.classification = enclave;
    date = new Date(date);
    outage.outageDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), 
      date.getDate()));
    if (collections.outages) {
      const result = await collections.outages.insertOne(outage);
      outage._id = result.insertedId;
      outage.id = result.insertedId.toString();
      return outage;
    } else {
      throw new Error('no outages collection');
    }
  }

  /**
   * This method will update an outage by field with the value provided.  The value will
   * be converted to the proper data type.
   * @param id The string value for the outage identifier.
   * @param field The string value for the field within the outage to update.
   * @param value The string value (converted) to place in the field.
   * @returns The outage object that was updated.
   */
  async updateOutage(id: string, field: string, value: string): Promise<Outage> {
    if (collections.outages) {
      const query = { _id: new ObjectId(id) };
      const iOutage = await collections.outages.findOne<IOutage>(query);
      if (iOutage) {
        const outage = new Outage(iOutage);
        switch (field.toLowerCase()) {
          case "date":
          case "outagedate":
            let date = new Date(Date.parse(value));
            outage.outageDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), 
              date.getDate()));
            break;
          case "ground":
          case "system":
          case "groundsystem":
            outage.groundSystem = value;
            break;
          case "classification":
          case "enclave":
            outage.classification = value;
            break;
          case "outagenumber":
          case "number":
            outage.outageNumber = Number(value);
            break;
          case "minutes":
          case "outageminutes":
            outage.outageMinutes = Number(value);
            break;
          case "subsystem":
            outage.subSystem = value;
            break;
          case "reference":
          case "referenceid":
          case "serena":
            outage.referenceId = value;
            break;
          case "major":
          case "majorsystem":
            outage.majorSystem = value;
            break;
          case "problem":
            outage.problem = value;
            break;
          case "fix":
          case "fixaction":
            outage.fixAction = value;
            break;
          case "mission":
          case "missionoutage":
            outage.missionOutage = (value.toLowerCase() === 'true');
            break;
          case "capability":
            outage.capability = value;
            break;
          default:
            throw new Error(`unknown field: ${field}`);
        }
        await collections.outages.replaceOne(query, outage);
        return outage;
      }  else {
        throw new Error('outage not found');
      }
    } else {
      throw new Error('no outage collection');
    }
  }

  /**
   * This method will remove an outage from the database based on its identifier.
   * @param id The string value for the outage identifier to delete.
   * @returns A message object stating the outage was deleted.
   */
  async deleteOutage(id: string): Promise<Message> {
    if (collections.outages) {
      const query = { _id: new ObjectId(id) };
      await collections.outages.deleteOne(query);
      return { message: 'outage deleted'};
    } else {
      throw new Error('no outage collection');
    }
  }
}