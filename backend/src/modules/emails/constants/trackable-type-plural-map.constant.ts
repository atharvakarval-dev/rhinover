import { TrackableType } from "../enums/trackable-type.enum";

export const TrackableTypePluralMap = {
    [TrackableType.DEAL]: 'deals',
    [TrackableType.COMPANY]: 'companies',
    [TrackableType.CONTACT]: 'contacts',
} as const;
