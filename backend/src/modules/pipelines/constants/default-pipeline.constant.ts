import { DEAL_STAGE_SEQUENCE } from 'src/common/enums/crm.enum';

/**
 * Default pipeline seeded when an organization is created.
 * Mirrors the Meritmap CRM spec: 9 selling stages plus the two terminal
 * states (Closed Won / Closed Lost).
 */
export const DEFAULT_PIPELINE = {
    NAME: 'Default',
    STAGES: DEAL_STAGE_SEQUENCE.map((stage, index) => ({
        name: stage.name,
        probability: stage.probability,
        sequenceNo: index + 1,
    })),
} as const;
