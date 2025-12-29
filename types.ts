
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
  mediaScore: string;
  image: string;
  releaseDate: string;
  status?: AppStatus; // Defaults to Approved for mock data
}

export interface FilterState {
  search: string;
  platform: Platform | 'All';
  type: AppType | 'All';
  mode: XRMode | 'All';
}

export type Language = 'en' | 'zh';
export type ViewState = 'home' | 'login' | 'admin' | 'submit';
