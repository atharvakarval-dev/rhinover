export enum DATE_TIME_FORMAT {
    date = 'dd/MM/yyyy',
    dateTime12h = 'dd/MM/yyyy hh:mm a',
    dateTime24h = 'dd/MM/yyyy HH:mm',
    dateTime12hSensitive = 'dd/MM/yyyy hh:mm:ss a',
    dateTime24hSensitive = 'dd/MM/yyyy HH:mm:ss',
    time12h = 'hh:mm a',
    time24h = 'HH:mm',
    time12hGMT = "hh:mm a 'GMT'XXX",
    time24hGMT = "HH:mm 'GMT'XXX",
};

export const selectDateValue = 'date';