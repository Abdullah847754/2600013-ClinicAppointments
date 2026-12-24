// Name: Abdullah Rasheed | Reg No: 2600013
import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { listDoctors } from './api'

export const fetchDoctors = createAsyncThunk('doctors/list', listDoctors)

const doctorsSlice = createSlice({
  name: 'doctors',
  initialState: { items: [], status: 'loading', error: '' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDoctors.pending, (state) => { state.status = 'loading' })
      .addCase(fetchDoctors.fulfilled, (state, action) => {
        state.status = 'done'
        state.items = action.payload
      })
      .addCase(fetchDoctors.rejected, (state, action) => {
        state.status = 'error'
        state.error = action.error.message
      })
  },
})

export const store = configureStore({ reducer: { doctors: doctorsSlice.reducer } })