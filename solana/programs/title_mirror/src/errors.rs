use anchor_lang::prelude::*;

#[error_code]
pub enum MirrorError {
    #[msg("Zero address / empty key")]
    ZeroAddress,
    #[msg("Threshold too low: need n>=3 and threshold >= ceil(2n/3)")]
    ThresholdTooLow,
    #[msg("Invalid relayer set (duplicate or empty)")]
    InvalidRelayerSet,
    #[msg("Too many relayers")]
    TooManyRelayers,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Paused")]
    Paused,
    #[msg("Wrong domain (chain / emitter / epoch / version)")]
    WrongDomain,
    #[msg("Invalid quorum")]
    InvalidQuorum,
    #[msg("Instructions sysvar address mismatch (R3)")]
    InvalidInstructionsSysvar,
    #[msg("Message already processed (I3)")]
    MessageAlreadyProcessed,
    #[msg("Unsupported message type")]
    UnsupportedMsgType,
    #[msg("Invalid packet / payload")]
    InvalidPacket,
    #[msg("Unauthorized transfer path (I5)")]
    UnauthorizedTransferPath,
    #[msg("Mint mismatch (R4)")]
    MintMismatch,
    #[msg("Config mismatch (R4)")]
    ConfigMismatch,
    #[msg("Escrow is not Pending")]
    EscrowNotPending,
    #[msg("Hard deadline not reached yet (D5)")]
    TooEarlyForRefund,
    #[msg("Approved after hardDeadline rejected (D6)")]
    LateApprovalRejected,
    #[msg("Deadline must be in the future")]
    DeadlineInPast,
    #[msg("Amount / payment mismatch")]
    AmountMismatch,
    #[msg("Arithmetic overflow")]
    MathOverflow,
    #[msg("Escrow seller / amount mismatch for court cancel (P7)")]
    EscrowCourtMismatch,
    #[msg("Resolution hash required")]
    MissingResolutionHash,
    #[msg("Packet nonce must be non-zero")]
    ZeroNonce,
    #[msg("Packet nonce already used")]
    NonceAlreadyUsed,
}
