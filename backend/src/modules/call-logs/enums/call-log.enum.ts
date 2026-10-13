export enum CallType {
  INCOMING = 'Incoming',
  OUTGOING = 'Outgoing',
}

export enum CallStatus {
  COMPLETED = 'Completed',
  BUSY = 'Busy',
  NO_ANSWER = 'No Answer',
  FAILED = 'Failed',
  IN_PROGRESS = 'In Progress',
  RINGING = 'Ringing',
  INITIATED = 'Initiated',
  QUEUED = 'Queued',
  CANCELLED = 'Canceled',
}

export enum TelephonyMedium {
  MANUAL = 'Manual',
  TWILIO = 'Twilio',
  EXOTEL = 'Exotel',
}
