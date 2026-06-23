from typing import List
from wps_backend.visa_tracker_models import RenewalState, DocumentType

def get_renewal_checklist(doc_type: DocumentType) -> List[str]:
    """
    Returns renewal checklists based on the specific UAE authority.
    """
    if doc_type == DocumentType.RESIDENCE_VISA:
        return [
            "Medical fitness test booking & certificate",
            "ICA Emirates ID card application renewal receipt",
            "MOHRE labour card/contract approval confirmation",
            "GDRFA visa stamping appointment & biometric schedule"
        ]
    elif doc_type == DocumentType.LABOUR_CARD:
        return [
            "Original passport with visa page scan",
            "Current work contract or employer NOC",
            "MOHRE Tawteen portal service fee payment receipt"
        ]
    elif doc_type == DocumentType.EMIRATES_ID:
        return [
            "Valid UAE residence visa / entry permit copy",
            "Passport copy with active validity of at least 6 months",
            "ICA registration biometrics appointment slip"
        ]
    return ["General document copy scan upload", "Employer sign-off"]

def validate_state_transition(current_state: RenewalState, new_state: RenewalState) -> bool:
    """
    State machine validation.
    NOT_STARTED -> INITIATED -> IN_PROGRESS -> SUBMITTED_TO_AUTHORITY -> APPROVED -> COMPLETED
                                                                              ↓
                                                                           REJECTED -> IN_PROGRESS
    """
    # Allow mapping transition rules
    allowed = {
        RenewalState.NOT_STARTED: [RenewalState.INITIATED],
        RenewalState.INITIATED: [RenewalState.IN_PROGRESS, RenewalState.NOT_STARTED],
        RenewalState.IN_PROGRESS: [RenewalState.SUBMITTED_TO_AUTHORITY, RenewalState.REJECTED],
        RenewalState.SUBMITTED_TO_AUTHORITY: [RenewalState.APPROVED, RenewalState.REJECTED],
        RenewalState.APPROVED: [RenewalState.COMPLETED],
        RenewalState.REJECTED: [RenewalState.IN_PROGRESS],
        RenewalState.COMPLETED: []
    }
    
    # Allow direct rollback or admin overrides if explicitly permitted, or strict adherence
    return new_state in allowed.get(current_state, [])
