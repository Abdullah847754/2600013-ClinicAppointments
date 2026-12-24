// Name: Abdullah Rasheed | Reg No: 2600013
const doctors = ['Dr. Sara Khan', 'Dr. Ali Raza', 'Dr. Hina Malik']

export default function Doctors() {
  return (
    <ul>
      {doctors.map((name) => <li key={name}>{name}</li>)}
    </ul>
  )
}
