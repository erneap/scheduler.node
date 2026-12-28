import { IMission, Mission, MissionSensor, MissionSensorOutage } from 'scheduler-models/metrics';
import { collections } from "./mongoconnect";
import { ObjectId } from "mongodb";
import { GeneralTypes, ISystemInfo, SystemInfo } from "scheduler-models/metrics/systemdata";
import { Message } from "scheduler-models/general";
import { readFile } from 'fs/promises';
import { read } from 'fs';

export class MissionService {
  initialPath: string = '';
  initial: ISystemInfo = {};

  constructor() {
    const initialPath = process.env.INITIAL_FILE_LOCATION;
    if (initialPath) {
      this.initialPath = initialPath;
    }
  }

  

  /**
   * This method will provide a list of missions in the database where the mission is 
   * assigned to the team, site and within a 24-hour period of the date given.
   * @param team The string value for the team identifier
   * @param site The string value for the site identifier
   * @param date The date value for the start of the 24-hour period.
   * @returns A list of missions that match the team, site and within the 24-hour period.
   */
  async getByDate(team: string, site: string, date: Date): Promise<Mission[]> {
    const missions: Mission[] = [];
    if (collections.missions) {
      date = new Date(date);
      const start = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const end = new Date(start.getTime() + (24 * 3600000) - 100);
      const query = { team: team, site: site, missionDate: { $gte: start, $lte: end}};
      const msnCursor = collections.missions.find<IMission>(query);
      const msnArray = await msnCursor.toArray();
      msnArray.forEach(msn => {
        missions.push(new Mission(msn));
      })
    } else {
      throw new Error('mission collection not found');
    }
    return missions;
  }

  /**
   * This method will provide a list of missions in the database where the mission is 
   * assigned to the team, site and within the period defined by the start and end dates
   * given.
   * @param team The string value for the team identifier
   * @param site The string value for the site identifier
   * @param start The date value for the start of the period looking for.
   * @param end The date value for the end of the period looking for.
   * @returns A list of missions that match the team, site and within the period.
   */
  async getByDates(team: string, site: string, start: Date, end: Date): Promise<Mission[]> {
    const missions: Mission[] = [];
    if (collections.missions) {
      start = new Date(start);
      end = new Date(end);
      const query = { team: team, site: site, missionDate: { $gte: start, $lte: end}};
      const msnCursor = collections.missions.find<IMission>(query);
      const msnArray = await msnCursor.toArray();
      msnArray.forEach(msn => {
        missions.push(new Mission(msn));
      })
    } else {
      throw new Error('mission collection not found');
    }
    return missions;
  }

  /**
   * This method will provide a list of missions in the database where the mission is
   * assigned to the team, site, and within a 24-hour period of the date given and using
   * the mission platform (airframe) provided.
   * @param team The string value for the team identifier
   * @param site The string value for the site identifier
   * @param date The date value for the start of the 24-hour period.
   * @param platform The string value for the platform (airframe) 
   * @returns A list of missions that match the team, site, platform and within the 
   * 24-hour period.
   */
  async getByDateAndPlatform(team: string, site: string, date: Date, platform: string)
    : Promise<Mission[]> {
    const missions: Mission[] = [];
    if (collections.missions) {
      date = new Date(date);
      const start = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const end = new Date(start.getTime() + (24 * 3600000) - 100);
      const query = { team: team, site: site, missionDate: { $gte: start, $lte: end}, 
        platformID: platform};
      const msnCursor = collections.missions.find<IMission>(query);
      const msnArray = await msnCursor.toArray();
      msnArray.forEach(msn => {
        missions.push(new Mission(msn));
      })
    } else {
      throw new Error('mission collection not found');
    }
    return missions;
  }

  /**
   * This method will provide a single mission in the database where the mission is
   * assigned to the team, site, platform, within the 24-hour period and the sortie
   * identifier.
   * @param team The string value for the team identifier
   * @param site The string value for the site identifier
   * @param date The date value for the start of the 24-hour period.
   * @param platform The string value for the platform (airframe) 
   * @param sortie The numeric value for the sortie or mission number for that day.
   * @returns A mission object which meets the criteria given.
   */
  async getByDatePlatformAndSortie(team: string, site: string, date: Date, 
    platform: string, sortie: number): Promise<Mission[]> {
    const missions: Mission[] = [];
    if (collections.missions) {
      date = new Date(date);
      const start = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const end = new Date(start.getTime() + (24 * 3600000) - 100);
      const query = { team: team, site: site, missionDate: { $gte: start, $lte: end}, 
        platformID: platform, sortieID: sortie};
      const msnCursor = collections.missions.find<IMission>(query);
      const msnArray = await msnCursor.toArray();
      msnArray.forEach(msn => {
        missions.push(new Mission(msn));
      })
    } else {
      throw new Error('mission collection not found');
    }
    return missions;
  }

  /**
   * This method will provide a single mission based on its identifier as determined by
   * the database during creation/insert.
   * @param id The string value for the mission's identifier.
   * @returns A mission object which meets the criteria given.
   */
  async getById(id: string): Promise<Mission> {
    if (collections.missions) {
      const query = { _id: new ObjectId(id)};
      const iMsn = await collections.missions.findOne<IMission>(query);
      if (iMsn) {
        const msn = new Mission(iMsn);
        return msn;
      } else {
        throw new Error('No mission for id');
      }
    } else {
      throw new Error('mission collection not found');
    }
  }

  /**
   * This method will create a mission object with default data, so it can be updated
   * @param team The string value for the team identifier
   * @param site The string value for the site identifier
   * @param date The date value for the mission date.
   * @param platform The string value for the platform (airframe) 
   * @param sortie The numeric value for the sortie or mission number for that day.
   * @returns A mission object that was created and provided an identifier from the 
   * database insert method.
   */
  async createMission(team: string, site: string, date: Date, platform: string, 
    sortie: number, sensor?: string): Promise<Mission> {
    let bFound = false;
    try {
      const iMsn = await this.getByDatePlatformAndSortie(team, site, date, platform, 
        sortie);
      if (iMsn && iMsn.length > 0) {
        bFound = true;
        const msn = new Mission(iMsn[0]);
        return msn;
      }
    } catch (err) {}
    if (!bFound) {
      const msn = new Mission();
      msn.team = team;
      msn.site = site;
      msn.missionDate = new Date(date);
      msn.platformID = platform;
      msn.sortieID = sortie;
      msn.exploitation = 'PRIMARY';
      msn.primaryDCGS = '';
      msn.communications = 'NON-LOS';
      msn.tailNumber = '';
      msn.missionOverlap = 0;
      msn.executed = true;
      msn.aborted = false;
      msn.cancelled = false;
      msn.indefDelay = false;

      // get sensors for platform
      msn.sensors = await this.getMissionSensors(msn.platformID, 'PRIMARY', sensor);

      if (collections.missions) {
        const result = await collections.missions.insertOne(msn);
        msn._id = result.insertedId;
        msn.id = result.insertedId.toString();
        return msn;
      } else {
        throw new Error('no mission collection found')
      }
    }
    throw new Error('problem creating mission');
  }

  /**
   * This function will provide mission sensor array based on the platform and exploitation.
   * if the exploitation isn't given, it defaults to "primary".  The sensor information is
   * gotten from the initial.json (SystemInfo).
   * @param platform The string value for the platform (airframe) 
   * @param exploitation The type of exploitation.  It will be either primary, shadow or
   * federated.
   * @returns An array of mission sensors with default values for the given platform.  The
   * most sensor will be three based on sensor type (GEOINT, XINT, MIST).
   */
  async getMissionSensors(platform: string, exploitation?: string, sensor?: string)
    : Promise<MissionSensor[]> {
    if (!exploitation) {
      exploitation = 'primary';
    }
    let geointSensor: MissionSensor | undefined;
    let xintSensor : MissionSensor | undefined;
    let ddsaSensor : MissionSensor | undefined;
    if (!this.initial.classifications) {
      try {
        const data = await readFile(this.initialPath, 'utf-8');
        const json = JSON.parse(data) as ISystemInfo;
        this.initial = json;
      } catch (err) {
        throw err;
      }
    }
    const initialData = new SystemInfo(this.initial as ISystemInfo);
    if (initialData.platforms) {
      initialData.platforms.forEach(plat => {
        if (plat.id.toLowerCase() === platform.toLowerCase()) {
          plat.sensors.forEach(sen => {
            switch (sen.generalType) {
              case 1:
                // geoint sensor
                if (!geointSensor && (!sensor || sensor.toLowerCase() === sen.id.toLowerCase())) {
                  geointSensor = new MissionSensor();
                  geointSensor.sensorID = sen.id;
                  geointSensor.sensorType = GeneralTypes.GEOINT;
                  geointSensor.sortID = sen.sortID;
                  geointSensor.groundOutage = 0
                  sen.exploitations!.forEach(exp => {
                    if (exp.exploitation.toLowerCase().includes(exploitation.toLowerCase()) 
                      && geointSensor) {
                      geointSensor.preflightMinutes = exp.standardTimes.preflightMinutes;
                      geointSensor.postflightMinutes = exp.standardTimes.postflightMinutes;
                      geointSensor.scheduledMinutes = exp.standardTimes.scheduledMinutes;
                      initialData.groundSystems?.forEach(gs => {
                        let found = false;
                        if (gs.checkForUse && gs.exploitations.length > 0) {
                          gs.exploitations.forEach(gexp => {
                            if (gexp.platformID.toLowerCase() === platform.toLowerCase()
                              && gexp.sensorType.toLowerCase() === geointSensor!.sensorID.toLowerCase()) {
                              found = true;
                            }
                          })
                        }
                        if (found) {
                          if (geointSensor && !geointSensor.equipment) {
                            geointSensor.equipment = [];
                          }
                          if (geointSensor && geointSensor.equipment) {
                            geointSensor.equipment.push(gs.id.toLowerCase());
                          }
                        }
                      })
                    }
                  });
                }
                break;
              case 2: 
                if (!xintSensor) {
                  xintSensor = new MissionSensor();
                  xintSensor.sensorID = sen.id;
                  xintSensor.sensorType = GeneralTypes.XINT;
                  xintSensor.sortID = sen.sortID;
                  xintSensor.groundOutage = 0
                  sen.exploitations!.forEach(exp => {
                    if (exp.exploitation.toLowerCase().includes(exploitation.toLowerCase()) 
                      && xintSensor) {
                      xintSensor.preflightMinutes = exp.standardTimes.preflightMinutes;
                      xintSensor.postflightMinutes = exp.standardTimes.postflightMinutes;
                      xintSensor.scheduledMinutes = exp.standardTimes.scheduledMinutes;
                      initialData.groundSystems!.forEach(gs => {
                        let found = false;
                        if (gs.checkForUse && gs.exploitations.length > 0) {
                          gs.exploitations.forEach(gexp => {
                            if (gexp.platformID.toLowerCase() === platform.toLowerCase()
                              && gexp.sensorType.toLowerCase() === xintSensor!.sensorID.toLowerCase()) {
                              found = true;
                            }
                          })
                        }
                        if (found) {
                          if (xintSensor && !xintSensor.equipment) {
                            xintSensor.equipment = [];
                          }
                          if (xintSensor && xintSensor.equipment) {
                            xintSensor.equipment.push(gs.id.toLowerCase());
                          }
                        }
                      })
                    }
                  });
                }
                break;
              case 3:
                if (!ddsaSensor) {
                  ddsaSensor = new MissionSensor();
                  ddsaSensor.sensorID = sen.id;
                  ddsaSensor.sensorType = GeneralTypes.XINT;
                  ddsaSensor.sortID = sen.sortID;
                  ddsaSensor.groundOutage = 0
                  sen.exploitations!.forEach(exp => {
                    if (exp.exploitation.toLowerCase().includes(exploitation.toLowerCase()) 
                      && ddsaSensor) {
                      ddsaSensor.preflightMinutes = exp.standardTimes.preflightMinutes;
                      ddsaSensor.postflightMinutes = exp.standardTimes.postflightMinutes;
                      ddsaSensor.scheduledMinutes = exp.standardTimes.scheduledMinutes;
                      initialData.groundSystems!.forEach(gs => {
                        let found = false;
                        if (gs.checkForUse && gs.exploitations.length > 0) {
                          gs.exploitations.forEach(gexp => {
                            if (gexp.platformID.toLowerCase() === platform.toLowerCase()
                              && gexp.sensorType.toLowerCase() === ddsaSensor!.sensorID.toLowerCase()) {
                              found = true;
                            }
                          })
                        }
                        if (found) {
                          if (ddsaSensor && !ddsaSensor.equipment) {
                            ddsaSensor.equipment = [];
                          }
                          if (ddsaSensor && ddsaSensor.equipment) {
                            ddsaSensor.equipment.push(gs.id.toLowerCase());
                          }
                        }
                      })
                    }
                  });
                }
                break;
            }
          })
        }
      })
    }
    const sensors : MissionSensor[] = [];
    if (geointSensor) {
      sensors.push(geointSensor);
    }
    if (xintSensor) {
      sensors.push(xintSensor);
    }
    if (ddsaSensor) {
      sensors.push(ddsaSensor);
    }
    sensors.sort((a,b) => a.compareTo(b));
    return sensors;
  }

  /**
   * This method will update the mission's basic information.  The information to be 
   * updated is based on the field and the value is a string, when provided but will be
   * converted to the type needed for the field.
   * @param id The string identifier for the mission.
   * @param field The string value telling this method which data member to update.
   * @param value The string value to update the field with.
   * @returns A mission object for the requested identifier, with the field updated.
   */
  async updateMission(id: string, field: string, value: string): Promise<Mission> {
    if (collections.missions) {
      const query = {_id: new ObjectId(id)};
      const iMsn = await collections.missions.findOne<IMission>(query);
      if (iMsn) {
        const msn = new Mission(iMsn);
        switch (field.toLowerCase()) {
          case "msndate":
          case "missiondate":
            const date = new Date(Date.parse(value));
            msn.missionDate = date;
            break;
          case "platform":
          case "platformid":
            msn.platformID = value;
            msn.sensors = await this.getMissionSensors(value, msn.exploitation);
            break;
          case "sortie":
          case "sortidid":
            msn.sortieID = Number(value);
            break;
          case "exploitation":
            msn.exploitation = value;
            msn.sensors = await this.getMissionSensors(msn.platformID, value);
            break;
          case "dcgs":
          case "primary":
          case "primarydcgs":
            msn.primaryDCGS = value;
            break;
          case "communications":
            msn.communications = value;
            break;
          case "tail":
          case "tailno":
          case "tailnumber":
            msn.tailNumber = value;
            break;
          case "overlap":
          case "msnoverlap":
          case "missionoverlap":
            msn.missionOverlap = Number(value)
            break;
          case "isexecuted":
            switch (value.toLowerCase()) {
              case "executed":
                msn.executed = true;
                msn.cancelled = false;
                msn.aborted = false;
                msn.indefDelay = false;
                break;
              case "cancelled":
                msn.executed = false;
                msn.cancelled = true;
                msn.aborted = false;
                msn.indefDelay = false;
                break;
              case "aborted":
                msn.executed = false;
                msn.cancelled = false;
                msn.aborted = true;
                msn.indefDelay = false;
                break;
              case "indef":
              case "indefdelay":
                msn.executed = false;
                msn.cancelled = false;
                msn.aborted = false;
                msn.indefDelay = true;
                break;
            }
            break;
          case "change":
          case "changesensor":
          case "changeimint":
          case "changeimintsensor":
          case "imintsensor":
            // remove the old imint/geoint sensor
            let found = -1;
            msn.sensors.forEach((sen, s) => {
              if (sen.sensorType === GeneralTypes.GEOINT) {
                found = s;
              }
            });
            if (found >= 0) {
              msn.sensors.splice(found, 1);
            }

            // now add a new one from the initial json file.
            const initialData = new SystemInfo(this.initial as ISystemInfo);
            if (initialData.platforms) {
              initialData.platforms.forEach(plat => {
                if (plat.id.toLowerCase() === msn.platformID.toLowerCase()) {
                  plat.sensors.forEach(sen => {
                    if (sen.generalType === 1 && sen.id.toLowerCase() === value.toLowerCase()) {
                      // geoint sensor
                      const geointSensor = new MissionSensor();
                      geointSensor.sensorID = sen.id;
                      geointSensor.sensorType = GeneralTypes.GEOINT;
                      geointSensor.sortID = sen.sortID;
                      geointSensor.groundOutage = 0
                      sen.exploitations!.forEach(exp => {
                        if (exp.exploitation.toLowerCase().includes(msn.exploitation.toLowerCase()) 
                          && geointSensor) {
                          geointSensor.preflightMinutes = exp.standardTimes.preflightMinutes;
                          geointSensor.postflightMinutes = exp.standardTimes.postflightMinutes;
                          geointSensor.scheduledMinutes = exp.standardTimes.scheduledMinutes;
                          initialData.groundSystems!.forEach(gs => {
                            let found = false;
                            if (gs.checkForUse && gs.exploitations.length > 0) {
                              gs.exploitations.forEach(gexp => {
                                if (gexp.platformID.toLowerCase() === msn.platformID.toLowerCase()
                                  && gexp.sensorType.toLowerCase() === geointSensor!.sensorID.toLowerCase()) {
                                  found = true;
                                }
                              })
                            }
                            if (found) {
                              if (geointSensor && !geointSensor.equipment) {
                                geointSensor.equipment = [];
                              }
                              if (geointSensor && geointSensor.equipment) {
                                geointSensor.equipment.push(gs.id.toLowerCase());
                              }
                            }
                          })
                        }
                      });
                      msn.sensors.push(geointSensor);
                      msn.sensors.sort((a,b) => a.compareTo(b));
                    }
                  });
                }
              });
            }
            break;
          case "comment":
            msn.comments = value;
            break;
          default:
            throw new Error(`unknown field: ${field}`);
        }
        // now replace the mission in the database and return the modified mission
        await collections.missions.replaceOne(query, msn);
        return msn;
      } else {
        throw new Error('no mission found for id');
      }
    } else {
      throw new Error('no mission collection found')
    }
  }

  /**
   * This method is used to update a mission's sensor based on the mission and sensor
   * identifiers, update a single field within the sensor with the value given.
   * @param msnid The string value for the mission's identifier.
   * @param sensorid The string value for the mission sensor's identifier.
   * @param field The string value for the field to update.
   * @param value The string value to update the field with.  It will be converted to
   * a data type needed.
   * @returns A mission object for the requested identifier, with the field updated.
   */
  async updateMissionSensor(msnid: string, sensorid: string, field: string, value: string)
    : Promise<Mission> {
    if (collections.missions) {
      const query = {_id: new ObjectId(msnid)};
      const iMsn = await collections.missions.findOne<IMission>(query);
      if (iMsn) {
        const msn = new Mission(iMsn);
        msn.sensors.forEach((sen, s) => {
          if (sen.sensorID.toLowerCase() === sensorid.toLowerCase()) {
            switch (field.toLowerCase()) {
              case "kit":
              case "kitnumber":
                sen.kitNumber = value;
                break;
              case "code":
              case "final":
              case "finalcode":
                sen.finalCode = Number(value);
                break;
              case "premission":
              case "preflight":
              case "preflighttime":
                sen.preflightMinutes = Number(value);
                break;
              case "scheduled":
              case "scheduledtime":
                sen.scheduledMinutes = Number(value);
                break;
              case "executed":
              case "executedtime":
                sen.executedMinutes = Number(value);
                break;
              case "postmission":
              case "postflight":
              case "postflighttime":
                sen.postflightMinutes = Number(value);
                break;
              case "additional":
              case "additionaltime":
                sen.additionalMinutes = Number(value);
                break;
              case "sensor":
              case "sensoroutage":
              case "sensorout":
                sen.sensorOutage.totalOutageMinutes = Number(value);
                break;
              case "hb":
              case "partialhb":
                sen.sensorOutage.partialHBOutageMinutes = Number(value);
                break;
              case "lb":
              case "partiallb":
                sen.sensorOutage.partialLBOutageMinutes = Number(value);
                break;
              case "ground":
              case "groundminutes":
              case "groundout":
                sen.groundOutage = Number(value);
                break;
              case "tower":
              case "towerid":
                sen.towerID = Number(value);
                break;
              case "comments":
                sen.comments = value;
                break;
              case "hap":
              case "hashap":
                sen.hasHap = (value.toLowerCase() === 'true' || value === '1');
                break;
              case "aps":
              case "apsplus":
                sen.modifyEquipment(field, value);
                break;
              case "reset":
                sen.additionalMinutes = 0;
                sen.comments = '';
                sen.executedMinutes = 0;
                sen.finalCode = 0;
                sen.preflightMinutes = 0;
                sen.scheduledMinutes = 0;
                sen.postflightMinutes = 0;
                sen.kitNumber = '';
                sen.sensorOutage = new MissionSensorOutage({
                  totalOutageMinutes: 0,
                  partialHBOutageMinutes: 0,
                  partialLBOutageMinutes: 0
                });
                sen.groundOutage = 0;
                sen.towerID = 0;
                sen.hasHap = false;
                break;
              default:
                throw new Error(`unknown field: ${field}`);
            }
            msn.sensors[s] = sen;
          }
        });
        await collections.missions.replaceOne(query, msn);
        return msn;
      } else {
        throw new Error('no mission found for id');
      }
    } else {
      throw new Error('no mission collection found')
    }
  }

  /**
   * This method will remove the requested mission based on its identifier.
   * @param id The string value for the mission to be deleted.
   * @returns a message object with the deletion status.
   */
  async removeMission(id: string): Promise<Message> {
    if (collections.missions) {
      const query = { _id: new ObjectId(id)};
      await collections.missions.deleteOne(query);
      return {message: 'mission deleted'};
    } else {
      throw new Error('no mission collection found')
    }
  }
}