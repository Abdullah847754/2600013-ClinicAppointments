// Name: Abdullah Rasheed | Reg No: 2600013
// Redux Toolkit: one slice for each data type
import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as api from './api'

// keeps the message and field errors of the fake API
const thunk = (name, call) => createAsyncThunk(name, async (arg, { rejectWithValue }) => {
  try {
    return await call(arg)
  } catch (error) {
    return rejectWithValue({ message: error.message, fields: error.fields || {} })
  }
})

export const fetchDoctors = thunk('doctors/list', api.listDoctors)
export const fetchPatients = thunk('patients/list', api.listPatients)
export const fetchAppointments = thunk('appointments/list', api.listAppointments)
export const addPatient = thunk('patients/add', api.createPatient)
export const deletePatient = thunk('patients/remove', api.removePatient)
export const bookAppointment = thunk('appointments/add', api.createAppointment)
export const editAppointment = thunk('appointments/update', api.updateAppointment)
export const cancelAppointment = thunk('appointments/remove', api.removeAppointment)
export const restoreAppointment = thunk('appointments/restore', api.restoreAppointment)

const makeSlice = (name, fetch, more = () => {}) => createSlice({
  name,
  initialState: { items: [], status: 'loading', error: '' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetch.pending, (state) => { if (state.status !== 'done') state.status = 'loading' })
      .addCase(fetch.fulfilled, (state, action) => {
        state.status = 'done'
        state.items = action.payload
      })
      .addCase(fetch.rejected, (state, action) => {
        state.status = 'error'
        state.error = action.payload?.message
      })
    more(builder)
  },
}).reducer

const add = (state, action) => { state.items.push(action.payload) }
const remove = (state, action) => { state.items = state.items.filter((x) => x.id !== action.payload) }

export const store = configureStore({
  reducer: {
    doctors: makeSlice('doctors', fetchDoctors),
    patients: makeSlice('patients', fetchPatients, (b) => {
      b.addCase(addPatient.fulfilled, add).addCase(deletePatient.fulfilled, remove)
    }),
    appointments: makeSlice('appointments', fetchAppointments, (b) => {
      b.addCase(bookAppointment.fulfilled, add)
        .addCase(restoreAppointment.fulfilled, add)
        .addCase(cancelAppointment.fulfilled, remove)
        .addCase(editAppointment.fulfilled, (state, action) => {
          state.items = state.items.map((x) => (x.id === action.payload.id ? action.payload : x))
        })
    }),
  },
})
