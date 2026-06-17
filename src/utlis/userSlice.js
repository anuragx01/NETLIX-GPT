import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name : 'user',
    initialState: {
        currentUser: null,
        loading: true,
    },
    reducers: {
        addUser:(state,action) => {
           state.currentUser = action.payload;
           state.loading = false;
        },
        removeUser : (state,action) => {
           state.currentUser = null;
           state.loading = false;
        },
        setAuthLoading: (state, action) => {
           state.loading = action.payload;
        }
    }
})

export const {addUser,removeUser,setAuthLoading} = userSlice.actions;

export default userSlice.reducer;
