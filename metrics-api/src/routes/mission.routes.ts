import express, { Request, Response } from 'express';
import { auth } from '../middleware/authorization.middleware';
import { MissionService, postLogEntry } from 'scheduler-services';
import { NewMission, UpdateMission } from 'scheduler-models/metrics';

const router = express.Router();

export default router;

/**
 * This router function will be used to provide an array of missions by team, site, 
 * date and platform.  This will allow the user to pick a mission to update, or create
 * a new one.
 */
router.get('/missions/bydateplatform/:team/:site/:msndate/:platform', auth, 
  async(req: Request, res: Response) => {
  try {
    const sDate = req.params.msndate as string;
    const platform = req.params.platform as string;
    const team = req.params.team as string;
    const site = req.params.site as string;
    if (sDate) {
      const msnDate = new Date(Date.parse(sDate));
      const msnService = new MissionService();
      const missions = await msnService.getByDateAndPlatform(team, site, msnDate, platform);
      res.status(200).json(missions);
    } else {
      throw new Error('No mission date given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: MissionsByDate: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: MissionsByDate: ${error.message}`}
    );
  }
});

/**
 * This router function will be used to provide an array of missions between two dates.
 */
router.get('/missions/byPeriod/:team/:site/:start/:end', auth, 
  async(req: Request, res: Response) => {
  try {
    const sStart = req.params.start as string;
    const sEnd = req.params.end as string;
    const platform = req.params.platform as string;
    const team = req.params.team as string;
    const site = req.params.site as string;
    if (sStart && sEnd) {
      const start = new Date(Date.parse(sStart));
      const end = new Date(Date.parse(sEnd));
      const msnService = new MissionService();
      const missions = await msnService.getByDates(team, site, start, end);
      res.status(200).json(missions);
    } else {
      throw new Error('No mission date given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: MissionsByDate: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: MissionsByDate: ${error.message}`}
    );
  }
});

/**
 * This router function will be used to provide a mission by mission identifier.  This
 * is a string value from the database.
 */
router.get('/mission/:id', auth, async(req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    if (id) {
      const msnService = new MissionService();
      const mission = await msnService.getById(id);
      res.status(200).json(mission);
    } else {
      throw new Error('No mission id given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: Mission: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: Mission: ${error.message}`}
    );
  }
});

/**
 * This router function will be used to create a blank mission in the database to allow
 * this mission data to be inputted.  The creation information provides the team, site, 
 * mission date, platform, and sortie information.
 */
router.post('/mission', auth, async(req: Request, res: Response) => {
  try {
    const data = req.body as NewMission;
    if (data) {
      const msnService = new MissionService();
      const mission = await msnService.createMission(data.team, data.site, 
        data.missionDate, data.platform, data.sortie, data.sensor);
      res.status(200).json(mission);
    } else {
      throw new Error('No mission id given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Post: Mission: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Post: Mission: ${error.message}`}
    );
  }
});

/**
 * This router function will be used to update a mission field, but not one of the 
 * mission's sensors.  The update information provides the mission identifier, the field
 * within the mission and the value for the update as a string.
 */
router.put('/mission', auth, async(req: Request, res: Response) => {
  try {
    const data = req.body as UpdateMission;
    if (data) {
      const msnService = new MissionService();
      const mission = await msnService.updateMission(data.id, data.field, data.value);
      res.status(200).json(mission);
    } else {
      throw new Error('No mission id given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Put: Mission: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Put: Mission: ${error.message}`}
    );
  }
});

/**
 * This router function will be used to update a mission's sensor.  The update information
 * provides the mission identifier, sensor id, the field within the sensor object and the
 * value for the update as a string.
 */
router.put('/mission/sensor', auth, async(req: Request, res: Response) => {
  try {
    const data = req.body as UpdateMission;
    if (data) {
      const msnService = new MissionService();
      const mission = await msnService.updateMissionSensor(data.id, data.sensorid, 
        data.field, data.value);
      res.status(200).json(mission);
    } else {
      throw new Error('No mission id given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Put: MissionSensor: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Put: MissionSensor: ${error.message}`}
    );
  }
});

/**
 * This router function will be used to delete a mission from mission collection.  It 
 * is done by identifier.
 */
router.delete('/mission/:id', auth, async(req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    if (id) {
      const msnService = new MissionService();
      const msn = await msnService.getById(id);
      const msg = await msnService.removeMission(id);
      const end = new Date();
      const start = new Date(end.getTime() - (120 * 24 * 3600000));
      const msns = await msnService.getByDates(msn.team, msn.site, start, end);
      res.status(200).json(msns);
    } else {
      throw new Error('No mission id given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Delete: Mission: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Delete: Mission: ${error.message}`}
    );
  }
});