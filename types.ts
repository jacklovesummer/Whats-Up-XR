
export enum Platform {
  Quest = 'Meta Quest',
  VisionOS = 'visionOS',
  SteamVR = 'SteamVR',
  PSVR2 = 'PSVR2',
  Pico = 'Pico'
}

export enum AppType {
  Game = 'Game',
  Productivity = 'Productivity',
  Social = 'Social',
  Education = 'Education',
  Creative = 'Creative'
}

export enum XRMode {
  VR = 'VR',
  AR = 'AR',
  MR = 'MR'
}

export enum AppStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected'
}

export enum UserRole {
  Admin = 'ADMIN',
  User = 'USER'
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  email: string;
}

export interface XRApp {
  id: string;
  name: string;
  nameZh: string;
  developer: string;
  platforms: Platform[];
  modes: XRMode[];
  type: AppType;
  description: string;
  descriptionZh: string;
  rating: number;
  /** Fix: Added mediaScore to resolve errors in data.ts */
  mediaScore?: string;
  image: string;
  releaseDate: string;
  /** Fix: status made optional to accommodate static data that is initialized later */
  status?: AppStatus;
}

export type ViewState = 'home' | 'login' | 'admin' | 'submit';
export type Language = 'en' | 'zh';
