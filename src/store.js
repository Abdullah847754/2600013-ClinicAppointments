// Name: Abdullah Rasheed | Reg No: 2600013
import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { listDoctors, listAppointments, addAppointment, removeAppointment, restoreAppointment as restoreApi, updateAppointment } from './api'

export const fetchDoctors = createAsyncThunk('doctors/list', listDoctors)
export const fetchAppointments = createAsyncThunk('appointments/list', listAppointments)
export const bookAppointment = createAsyncThunk('appointments/add', addAppointment)
export const cancelAppointment = createAsyncThunk('appointments/remove', removeAppointment)
export const restoreAppointment = createAsyncThunk('appointments/restore', restoreApi)

export const editAppointment = createAsyncThunk('appointments/update', updateAppointment)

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

const appointmentsSlice = createSlice({
  name: 'appointments',
  initialState: { items: [], status: 'loading' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAppointments.pending, (state) => { state.status = 'loading' })
      .addCase(fetchAppointments.rejected, (state) => { state.status = 'error' })
      .addCase(fetchAppointments.fulfilled, (state, action) => {
        state.status = 'done'
        state.items = action.payload
      })
      .addCase(bookAppointment.fulfilled, (state, action) => { state.items.push(action.payload) })
      .addCase(editAppointment.fulfilled, (state, action) => {
        state.items = state.items.map((a) => (a.id === action.payload.id ? action.payload : a))
      })
      .addCase(cancelAppointment.fulfilled, (state, action) => {
        state.items = state.items.filter((a) => a.id !== action.payload)
      })
      .addCase(restoreAppointment.fulfilled, (state, action) => { state.items.push(action.payload) })
  },
})

export const store = configureStore({
  reducer: { doctors: doctorsSlice.reducer, appointments: appointmentsSlice.reducer },
})