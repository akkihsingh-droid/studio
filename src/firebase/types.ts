import {type UserCredential, type User} from 'firebase/auth';

export type UserCredentials = {
  email: string;
  password?: string;
  idToken?: string;
};

export type AuthContextType = {
  user: User | null;
  loading: boolean;
  signUp: (credentials: UserCredentials) => Promise<UserCredential>;
};
