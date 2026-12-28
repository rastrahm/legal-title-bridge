//! Shared Eth→Sol inbound packet checks and payload parsers for `apply_*` instructions.
//! Keeps wire layout identical to PROTOCOLO / PacketCodec (no ABI/IDL change).

use anchor_lang::prelude::*;
use anchor_lang::system_program;

use crate::codec::{self, MsgType, Packet};
use crate::errors::MirrorError;
use crate::quorum;
use crate::state::{Config, UsedNonce, USED_NONCE_SEED};

/// Ensure `message_id` matches keccak of the wire bytes (I3 / replay binding).
pub fn require_message_id(wire: &[u8], message_id: &[u8; 32]) -> Result<()> {
    require!(
        codec::message_id_of_wire(wire) == *message_id,
        MirrorError::InvalidPacket
    );
    Ok(())
}

/// Domain checks for messages emitted by the configured Eth endpoint toward Solana.
pub fn require_eth_inbound_domain(packet: &Packet, config: &Config) -> Result<()> {
    require!(
        packet.version == codec::PACKET_VERSION,
        MirrorError::WrongDomain
    );
    require!(
        packet.dst_chain == config.local_chain_id,
        MirrorError::WrongDomain
    );
    require!(
        packet.src_chain == config.remote_chain_id,
        MirrorError::WrongDomain
    );
    require!(
        packet.emitter == config.eth_endpoint,
        MirrorError::WrongDomain
    );
    require!(packet.epoch == config.epoch, MirrorError::WrongDomain);
    Ok(())
}

/// Decode uint256 big-endian word → u64 (high 24 bytes must fit in u64 via low 8).
pub fn u256_be_to_u64(word: &[u8]) -> Result<u64> {
    require!(word.len() == 32, MirrorError::InvalidPacket);
    let mut u64buf = [0u8; 8];
    u64buf.copy_from_slice(&word[24..32]);
    Ok(u64::from_be_bytes(u64buf))
}

fn copy32(src: &[u8]) -> [u8; 32] {
    let mut out = [0u8; 32];
    out.copy_from_slice(src);
    out
}

/// ISSUE payload: assetId(32) ‖ amount(32) ‖ toHolder(32) = 96 bytes.
pub struct IssuePayload {
    pub asset_id: [u8; 32],
    pub amount: u64,
    pub to_holder: [u8; 32],
}

pub fn parse_issue_payload(payload: &[u8]) -> Result<IssuePayload> {
    require!(payload.len() == 96, MirrorError::InvalidPacket);
    let asset_id = copy32(&payload[0..32]);
    let amount = u256_be_to_u64(&payload[32..64])?;
    let to_holder = copy32(&payload[64..96]);
    require!(amount > 0, MirrorError::InvalidPacket);
    Ok(IssuePayload {
        asset_id,
        amount,
        to_holder,
    })
}

/// TRANSFER_DECISION payload: transferId(32) ‖ outcome(1) ‖ pad(1) ‖ amount(32) = 66 bytes.
pub struct DecisionPayload {
    pub transfer_id: [u8; 32],
    pub outcome: u8,
    pub amount: u64,
}

pub fn parse_decision_payload(payload: &[u8]) -> Result<DecisionPayload> {
    require!(payload.len() == 66, MirrorError::InvalidPacket);
    Ok(DecisionPayload {
        transfer_id: copy32(&payload[0..32]),
        outcome: payload[32],
        amount: u256_be_to_u64(&payload[34..66])?,
    })
}

/// FORCED_TRANSFER payload: assetId ‖ from ‖ to ‖ amount ‖ resolutionHash = 160 bytes.
pub struct ForcedPayload {
    pub asset_id: [u8; 32],
    pub from: [u8; 32],
    pub to: [u8; 32],
    pub amount: u64,
    pub resolution_hash: [u8; 32],
}

pub fn parse_forced_payload(payload: &[u8]) -> Result<ForcedPayload> {
    require!(payload.len() == 160, MirrorError::InvalidPacket);
    let asset_id = copy32(&payload[0..32]);
    let from = copy32(&payload[32..64]);
    let to = copy32(&payload[64..96]);
    let amount = u256_be_to_u64(&payload[96..128])?;
    let resolution_hash = copy32(&payload[128..160]);
    require!(amount > 0, MirrorError::InvalidPacket);
    require!(
        resolution_hash != [0u8; 32],
        MirrorError::MissingResolutionHash
    );
    Ok(ForcedPayload {
        asset_id,
        from,
        to,
        amount,
        resolution_hash,
    })
}

/// Decode wire, check type + domain, return packet for digest/quorum.
pub fn decode_typed_inbound(
    wire: &[u8],
    message_id: &[u8; 32],
    config: &Config,
    expected: MsgType,
) -> Result<Packet> {
    require_message_id(wire, message_id)?;
    let packet = codec::decode(wire).map_err(|_| MirrorError::InvalidPacket)?;
    require!(packet.msg_type == expected, MirrorError::UnsupportedMsgType);
    require_eth_inbound_domain(&packet, config)?;
    require!(packet.nonce != 0, MirrorError::ZeroNonce);
    Ok(packet)
}

/// Big-endian nonce bytes used as the `UsedNonce` PDA seed.
/// Short wires fall back to zero and are rejected later by `decode_typed_inbound`.
pub fn nonce_seed(wire: &[u8]) -> [u8; 8] {
    let mut seed = [0u8; 8];
    if let Some(bytes) = wire.get(codec::NONCE_OFFSET..codec::NONCE_OFFSET + 8) {
        seed.copy_from_slice(bytes);
    }
    seed
}

/// Record the inbound nonce as used by creating its marker PDA.
/// Call only after `verify_quorum`. A second use of the same nonce fails.
pub fn consume_nonce<'info>(
    marker: &AccountInfo<'info>,
    payer: &AccountInfo<'info>,
    system: &AccountInfo<'info>,
    nonce: u64,
) -> Result<()> {
    require!(nonce != 0, MirrorError::ZeroNonce);
    let seed = nonce.to_be_bytes();
    let (expected, bump) = Pubkey::find_program_address(&[USED_NONCE_SEED, &seed], &crate::ID);
    require_keys_eq!(*marker.key, expected, MirrorError::InvalidPacket);
    require!(
        *marker.owner == system_program::ID && marker.data_is_empty(),
        MirrorError::NonceAlreadyUsed
    );

    let seeds: &[&[u8]] = &[USED_NONCE_SEED, &seed, &[bump]];
    let signer = &[seeds];
    let rent = Rent::get()?.minimum_balance(UsedNonce::SIZE);
    let current = marker.lamports();
    if current < rent {
        // Top up instead of create_account so a pre-funded PDA cannot block delivery.
        system_program::transfer(
            CpiContext::new(
                system.clone(),
                system_program::Transfer {
                    from: payer.clone(),
                    to: marker.clone(),
                },
            ),
            rent - current,
        )?;
    }
    system_program::allocate(
        CpiContext::new_with_signer(
            system.clone(),
            system_program::Allocate {
                account_to_allocate: marker.clone(),
            },
            signer,
        ),
        UsedNonce::SIZE as u64,
    )?;
    system_program::assign(
        CpiContext::new_with_signer(
            system.clone(),
            system_program::Assign {
                account_to_assign: marker.clone(),
            },
            signer,
        ),
        &crate::ID,
    )?;
    let mut data = marker.try_borrow_mut_data()?;
    UsedNonce { bump, nonce }.try_serialize(&mut &mut data[..])?;
    Ok(())
}

/// Verify secp256k1 quorum over the packet signing digest (R3).
pub fn verify_quorum<'info>(
    instructions_sysvar: &AccountInfo<'info>,
    packet: &Packet,
    config: &Config,
) -> Result<()> {
    let digest = codec::signing_digest(packet).map_err(|_| MirrorError::InvalidPacket)?;
    quorum::verify_secp256k1_quorum(
        instructions_sysvar,
        &digest,
        &config.relayers,
        config.relayer_count as usize,
        config.threshold,
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    fn test_config() -> Config {
        Config {
            bump: 0,
            admin: Pubkey::default(),
            eth_endpoint: [0x11; 32],
            local_chain_id: 100001,
            remote_chain_id: 31337,
            epoch: 1,
            threshold: 2,
            relayer_count: 3,
            relayers: [[0u8; 20]; crate::state::MAX_RELAYERS],
            paused: false,
            hard_deadline_secs: 1,
            outbound_nonce: 0,
        }
    }

    fn issue_wire(nonce: u64) -> Vec<u8> {
        codec::encode(&Packet {
            version: codec::PACKET_VERSION,
            src_chain: 31337,
            dst_chain: 100001,
            emitter: [0x11; 32],
            epoch: 1,
            nonce,
            msg_type: MsgType::Issue,
            payload: vec![0u8; 96],
        })
        .unwrap()
    }

    #[test]
    fn inbound_rejects_zero_nonce_and_v1() {
        let cfg = test_config();
        let zero = issue_wire(0);
        let mid = codec::message_id_of_wire(&zero);
        assert!(decode_typed_inbound(&zero, &mid, &cfg, MsgType::Issue).is_err());

        let mut v1 = issue_wire(1);
        v1[0] = 1;
        let mid = codec::message_id_of_wire(&v1);
        assert!(decode_typed_inbound(&v1, &mid, &cfg, MsgType::Issue).is_err());

        let ok = issue_wire(9);
        let mid = codec::message_id_of_wire(&ok);
        let p = decode_typed_inbound(&ok, &mid, &cfg, MsgType::Issue).unwrap();
        assert_eq!(p.nonce, 9);
        assert_eq!(nonce_seed(&ok), 9u64.to_be_bytes());
        assert_eq!(nonce_seed(&[1, 2]), [0u8; 8]);
    }

    #[test]
    fn u256_be_to_u64_reads_low_bytes() {
        let mut word = [0u8; 32];
        word[31] = 7;
        word[30] = 1;
        assert_eq!(u256_be_to_u64(&word).unwrap(), 0x0107);
    }

    #[test]
    fn parse_issue_roundtrip_layout() {
        let mut payload = vec![0u8; 96];
        payload[0] = 0xaa;
        payload[63] = 5;
        payload[64] = 0xbb;
        let p = parse_issue_payload(&payload).unwrap();
        assert_eq!(p.amount, 5);
        assert_eq!(p.asset_id[0], 0xaa);
        assert_eq!(p.to_holder[0], 0xbb);
    }
}
