import { MongoClient, Db, Collection } from 'mongodb';

export const collections2: { 
  users?: Collection, 
  employees?: Collection,
  employees2?: Collection,
  work?: Collection,
  notifications?: Collection,
  teams?: Collection,
  help?: Collection,
  missions?: Collection,
  outages?: Collection
} = {}

export async function connectToDB2() {
  const uri = `${process.env.OLD_MONGO}`;
  if (uri) {
    try {
      const client = new MongoClient(uri);
      await client.connect();
      console.log('Connected to database');
      
      const db: Db = client.db('scheduler');
      let users: Collection = client.db('authenticate').collection("users");
      if (!users) {
        users = await db.createCollection("users");
      }
      collections2.users = users;
      let employees: Collection = db.collection("employees");
      if (!employees) {
        employees = await db.createCollection("employees");
      }
      collections2.employees = employees;
      let emp2: Collection = db.collection('employees2');
      if (!emp2) {
        emp2 = await db.createCollection('employees2');
      }
      collections2.employees2 = emp2;
      let work: Collection = db.collection('employeework');
      if (!work) {
        work = await db.createCollection("employeework");
      }
      collections2.work = work;
      let notifications: Collection = db.collection("notifications");
      if (!notifications) {
        notifications = await db.createCollection("notifications");
      }
      collections2.notifications = notifications;
      let teams = await db.collection('teams');
      if (!teams) {
        teams = await db.createCollection('teams');
      }
      collections2.teams = teams;
      let help = await db.collection('help');
      if (!help) {
        help = await db.createCollection('help');
      }
      collections2.help = help;

      // set up the metrics database and collection tables
      const metricsDB: Db = client.db('metrics2');
      let missions: Collection = metricsDB.collection('missions');
      if (!missions) {
        missions = await db.createCollection('missions');
      }
      collections2.missions = missions;
      let outages: Collection = metricsDB.collection('outages');
      if (!outages) {
        outages = await metricsDB.createCollection('outages');
      }
      collections2.outages = outages;
      console.log('Successfully connected to collections');
    } catch (error) {
      console.log(error);
    }
  }
}