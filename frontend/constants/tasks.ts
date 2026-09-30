import { selectDateValue } from "./utils"

export enum TaskType {
    CALL = 'Call',
    EMAIL = 'Email',
    MEETING = 'Meeting',
    TODO = 'Todo',
}

export enum TaskPriority {
    LOW = 'Low',
    MEDIUM = 'Medium',
    HIGH = 'High',
}

export enum AssociationType {
  DEAL = 'Deal',
  COMPANY = 'Company',
  CONTACT = 'Contact'
}

export const ReminderOptions = [
  { label: 'No Reminder', value: null },
  { label: 'At task due time', value: 0 },
  { label: '15 mins before', value: 15 },
  { label: '30 mins before', value: 30 },
  { label: '1 hour before', value: 60 },
  { label: '1 day before', value: 1440 },
  { label: 'Custom', value: selectDateValue },
]

export const TaskTypeOptions = [
  { label: 'Call', value: TaskType.CALL },
  { label: 'Email', value: TaskType.EMAIL },
  { label: 'To-do', value: TaskType.TODO },
  { label: 'Meeting', value: TaskType.MEETING },
]

export const TaskPriorityOptions = [
  { label: 'High', value: TaskPriority.HIGH },
  { label: 'Medium', value: TaskPriority.MEDIUM },
  { label: 'Low', value: TaskPriority.LOW },
]

export enum TaskStatus {
  PENDING = 'Pending',
  COMPLETED = 'Completed'
}