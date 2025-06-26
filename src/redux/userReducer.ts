import {SET_USER, CLEAR_USER} from './actionTypes';
import {User, UserActionTypes} from './userActions';

export interface UserState {
  currentUser: User | null;
}

const initialState: UserState = {
  currentUser: null,
};

const userReducer = (
  state: UserState = initialState,
  action: UserActionTypes,
): UserState => {
  switch (action.type) {
    case SET_USER:
      return {
        ...state,
        currentUser: action.payload,
      };
    case CLEAR_USER:
      return {
        ...state,
        currentUser: null,
      };
    default:
      return state;
  }
};

export default userReducer;
