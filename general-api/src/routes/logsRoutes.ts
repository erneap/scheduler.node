import { Request, Response, Router } from "express";
import { auth } from '../middleware/authorization.middleware';
import { Log, LogEntry, LogList } from "scheduler-models/general";
import { LogService, postLogEntry } from "scheduler-services";

const router = Router();

/**
 * This web api method will provide a list of available logs as the sub-directories
 * of the basic log directory from the environment.
 */
router.get('/logs', auth, async(req: Request, res: Response) => {
  try {
    const list = new LogList();
    const logService = new LogService();
    const answer = await logService.getAllLogs();
    answer.forEach(log => {
      list.logs.push(new Log(log));
    });
    res.status(200).json(list);
  } catch (err) {
    const error = err as Error;
    await postLogEntry('general', `logs: Get: Error: ${error.message}`);
    res.status(400).json({'message': error.message});
  }
});

/**
 * This web api method will provide a list of log entries for a 30-day period for a
 * single log, from a maximum date back 30 days.
 */
router.get('/log/:log/:date', auth, async(req: Request, res: Response) => {
  try {
    const logname = req.params.log as string;
    let maxDate = new Date(0);
    if (req.params.date) {
      maxDate = new Date(req.params.date as string);
    }
    const now = new Date();
    const logService = new LogService();
    const entries = await logService.getForApplicationDates(logname, maxDate, now);
    const log = new Log();
    log.name = logname;
    entries.forEach(entry => {
      log.entries.push(new LogEntry(entry));
    });
    log.entries.sort((a,b) => a.compareTo(b));
    
    // respond with the list of notices
    res.status(200).json(log);
  } catch (err) {
    const error = err as Error;
    await postLogEntry('general', `logs: Get/Log/Date: Error: ${error.message}`);
    res.status(400).json({'message': error.message});
  } 
});

/**
 * This web api method will provide a list of log entries for a 30-day period for a
 * single log, from a maximum date back 30 days.
 */
router.get('/log/:log', auth, async(req: Request, res: Response) => {
  try {
    const logname = req.params.log as string;
    const logService = new LogService();
    const entries = await logService.getForAppication(logname);
    const log = new Log();
    log.name = logname;
    entries.forEach(entry => {
      log.entries.push(new LogEntry(entry));
    });
    log.entries.sort((a,b) => a.compareTo(b));

    // respond with the list of notices
    res.status(200).json(log);
  } catch (err) {
    const error = err as Error;
    await postLogEntry('general', `logs: Get/Log: Error: ${error.message}`);
    res.status(400).json({'message': error.message});
  }
});

router.get('/log/dates/:log/:start/:end', auth, async(req: Request, res: Response) => {
  try {
    const logname = req.params.log as string;
    const sStart = req.params.start as string;
    const start = new Date(Date.parse(sStart));
    const sEnd = req.params.end as string;
    const end = new Date(Date.parse(sEnd));
    const logService = new LogService();
    const entries = await logService.getForApplicationDates(logname, start, end);
    const log = new Log();
    log.name = logname;
    entries.forEach(entry => {
      log.entries.push(new LogEntry(entry));
    });
    log.entries.sort((a,b) => a.compareTo(b));

    // respond with the list of notices
    res.status(200).json(log);
  } catch (err) {
    const error = err as Error;
    await postLogEntry('general', `logs: Get/Dates/Log: Error: ${error.message}`);
    res.status(400).json({'message': error.message});
  }
});

export default router;