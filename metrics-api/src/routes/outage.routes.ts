import express, { Request, Response } from 'express';
import { auth } from '../middleware/authorization.middleware';
import { OutageService, postLogEntry } from 'scheduler-services';
import { NewMission, NewOutage, UpdateMission, UpdateOutage } from 'scheduler-models/metrics';

const router = express.Router();

export default router;

router.get('/outages/all/:team/:site', auth, async(req: Request, res: Response) => {
  try {
    const team = req.params.team as string;
    const site = req.params.site as string;
    if (team !== '' && site !== '') {
      const outService = new OutageService();
      const outages = await outService.getAll(team, site);
      res.status(200).json(outages);
    } else {
      throw new Error('No team/site given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: All: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: All: ${error.message}`}
    );
  }
});

router.get('/outages/bydate/:team/:site/:date', auth, async(req: Request, res: Response) => {
  try {
    const team = req.params.team as string;
    const site = req.params.site as string;
    const sDate = req.params.date as string;
    if (team !== '' && site !== '' && sDate !== '') {
      const date = new Date(Date.parse(sDate));
      const outService = new OutageService();
      const outages = await outService.getAllForDate(team, site, date);
      res.status(200).json(outages);
    } else {
      throw new Error('No team/site/date given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: AllByDate: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: AllByDate: ${error.message}`}
    );
  }
});

router.get('/outages/byweek/:team/:site/:date', auth, async(req: Request, res: Response) => {
  try {
    const team = req.params.team as string;
    const site = req.params.site as string;
    const sDate = req.params.date as string;
    if (team !== '' && site !== '' && sDate !== '') {
      const date = new Date(Date.parse(sDate));
      const outService = new OutageService();
      const outages = await outService.getAllForWeek(team, site, date);
      res.status(200).json(outages);
    } else {
      throw new Error('No team/site/date given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: AllForWeek: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: AllForWeek: ${error.message}`}
    );
  }
});

router.get('/outages/forperiod/:team/:site/:start/:end', auth, async(req: Request, res: Response) => {
  try {
    const team = req.params.team as string;
    const site = req.params.site as string;
    const sStart = req.params.start as string;
    const sEnd = req.params.end as string;
    if (team !== '' && site !== '' && sStart !== '' && sEnd !== '') {
      const start = new Date(Date.parse(sStart));
      const end = new Date(Date.parse(sEnd));
      const outService = new OutageService();
      const outages = await outService.getAllByPeriod(team, site, start, end);
      res.status(200).json(outages);
    } else {
      throw new Error('No team/site/dates given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: AllByPeriod: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: AllByPeriod: ${error.message}`}
    );
  }
});

router.get('/outages/bysystem/:team/:site/:system', auth, async(req: Request, res: Response) => {
  try {
    const team = req.params.team as string;
    const site = req.params.site as string;
    const system = req.params.system as string;
    if (team !== '' && site !== '' && system !== '') {
      const outService = new OutageService();
      const outages = await outService.getAllBySystem(team, site, system);
      res.status(200).json(outages);
    } else {
      throw new Error('No team/site/system given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: allBySystem: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: allBySystem: ${error.message}`}
    );
  }
});

router.get('/outage/:id', auth, async(req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    if (id !== '') {
      const outService = new OutageService();
      const outage = await outService.getOutage(id);
      res.status(200).json(outage);
    } else {
      throw new Error('No identifier given')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Get: Outage: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Get: Outage: ${error.message}`}
    );
  }
});

router.post('/outage', auth, async(req: Request, res: Response) => {
  try {
    const data = req.body as NewOutage;
    if (data.team !== '' && data.site !== '' && data.system !== '' && data.enclave !== '') {
      const outService = new OutageService();
      const outage = await outService.createOutage(data.team, data.site, data.system, 
        data.enclave, data.outagedate);
      res.status(200).json(outage);
    } else {
      throw new Error('missing data')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Post: Outage: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Post: Outage: ${error.message}`}
    );
  }
});

router.put('/outage', auth, async(req: Request, res: Response) => {
  try {
    const data = req.body as UpdateOutage;
    if (data.id !== '' && data.field !== '') {
      const outService = new OutageService();
      const outage = await outService.updateOutage(data.id, data.field, data.value);
      res.status(200).json(outage);
    } else {
      throw new Error('missing data')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Put: Outage: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Put: Outage: ${error.message}`}
    );
  }
});

router.delete('/outage/:id', auth, async(req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    if (id !== '') {
      const outService = new OutageService();
      const outage = await outService.getOutage(id);
      const end = new Date();
      const start = new Date(end.getTime() - (365 * 24 * 3600000));
      await outService.deleteOutage(id);
      const outages = await outService.getAllByPeriod(outage.team, outage.site, start, end);
      res.status(200).json(outages);
    } else {
      throw new Error('missing data')
    }
  } catch (err) {
    console.log(err);
    const error = err as Error;
    postLogEntry('metrics', `Put: Outage: ${error.message}`);
    res.status(400).json(
      {message: `Metrics: Put: Outage: ${error.message}`}
    );
  }
});