import {SET_USER, CLEAR_USER} from './actionTypes';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface SetUserAction {
  type: typeof SET_USER;
  payload: User;
}

interface ClearUserAction {
  type: typeof CLEAR_USER;
}

export type UserActionTypes = SetUserAction | ClearUserAction;

export const setUser = (user: User): SetUserAction => {
  return {
    type: SET_USER,
    payload: user,
  };
};

export const clearUser = (): ClearUserAction => {
  return {
    type: CLEAR_USER,
  };
};
