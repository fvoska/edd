export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  googleId: string;
  role: Role;
  aiAccessEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}
