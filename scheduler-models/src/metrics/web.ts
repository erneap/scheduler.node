export interface NewMission {
  team: string;
  site: string;
  missionDate: Date;
  platform: string;
  sortie: number;
  sensor?: string;
}

export interface UpdateMission {
  id: string;
  sensorid: string;
  field: string;
  value: string;
}

export interface NewOutage {
  team: string;
  site: string;
  system: string;
  enclave: string;
  outagedate: Date;
}

export interface UpdateOutage {
  id: string;
  field: string;
  value: string;
}