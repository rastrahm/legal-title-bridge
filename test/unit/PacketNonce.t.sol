// SPDX-License-Identifier: MIT
pragma solidity 0.8.37;

import {Vm} from "forge-std/Vm.sol";

import {MockAttestationRegistry} from "../mocks/MockAttestationRegistry.sol";
import {BridgeEndpoint} from "../../src/BridgeEndpoint.sol";
import {BridgeErrors} from "../../src/errors/BridgeErrors.sol";
import {CodecErrors} from "../../src/errors/CodecErrors.sol";
import {IdentityRegistry} from "../../src/IdentityRegistry.sol";
import {Assertion} from "../../src/interfaces/IIdentityRegistry.sol";
import {TitleRegistry} from "../../src/TitleRegistry.sol";
import {MsgType, Packet, PacketCodec} from "../../src/libraries/PacketCodec.sol";
import {BridgePacketHelpers} from "../helpers/BridgePacketHelpers.sol";
import {IdentitySig} from "../helpers/IdentitySig.sol";

/// @notice Protocol v2 nonce rules on the Ethereum endpoint.
contract PacketNonceTest is BridgePacketHelpers, IdentitySig {
    BridgeEndpoint internal endpoint;
    TitleRegistry internal titles;
    IdentityRegistry internal identity;

    address internal admin = makeAddr("admin");
    address internal guardian = makeAddr("guardian");
    address internal issuer = makeAddr("issuer");
    address internal operator = makeAddr("operator");
    address internal court = makeAddr("court");

    uint256 internal r1Pk = 0xE01;
    uint256 internal r2Pk = 0xE02;
    uint256 internal r3Pk = 0xE03;
    uint256 internal verifierPk = 0xE11CE;

    uint64 internal constant LOCAL = 31337;
    uint64 internal constant REMOTE = 100001;
    bytes32 internal remoteEmitter = keccak256("solana-program");
    bytes32 internal assetId = keccak256("nonce-asset");
    bytes32 internal seller = keccak256("seller-sol");
    bytes32 internal buyer = keccak256("buyer-sol");

    function setUp() public {
        address[] memory relayers = new address[](3);
        relayers[0] = vm.addr(r1Pk);
        relayers[1] = vm.addr(r2Pk);
        relayers[2] = vm.addr(r3Pk);

        endpoint = new BridgeEndpoint(
            admin, guardian, relayers, 2, LOCAL, REMOTE, remoteEmitter, assetId, 1 days, 1_000_000, 10_000
        );
        identity = new IdentityRegistry(admin, vm.addr(verifierPk));
        MockAttestationRegistry attestation = new MockAttestationRegistry();
        titles = new TitleRegistry(admin, issuer, operator, court, address(identity), address(attestation));

        vm.startPrank(admin);
        titles.grantRole(titles.BRIDGE_ROLE(), address(endpoint));
        endpoint.setTitleRegistry(address(titles));
        titles.setBridgeEndpoint(address(endpoint));
        vm.stopPrank();

        _verify(seller);
        _verify(buyer);
        attestation.setCertified(assetId, true);
        vm.prank(issuer);
        titles.createAsset(assetId);
    }

    function _verify(bytes32 holder) internal {
        Assertion memory a =
            Assertion({holder: holder, country: 724, investorType: 1, expiry: uint64(block.timestamp + 365 days)});
        identity.registerAssertion(a, signAssertion(identity, verifierPk, a));
    }

    function _inbound(bytes32 tid, uint64 nonce) internal view returns (bytes memory wire, bytes[] memory sigs) {
        bytes memory payload = buildTransferRequestPayload(
            tid, seller, buyer, 10, keccak256("pay"), 1 ether, uint64(block.timestamp + 1 days), keccak256("travel")
        );
        Packet memory p =
            makeInboundPacket(REMOTE, LOCAL, remoteEmitter, endpoint.epoch(), MsgType.TRANSFER_REQUEST, payload);
        p.nonce = nonce;
        wire = PacketCodec.encode(p);
        uint256[] memory pks = new uint256[](2);
        pks[0] = r1Pk;
        pks[1] = r2Pk;
        sigs = signQuorumSorted(PacketCodec.signingDigest(p), pks);
    }

    function _outbounds() internal view returns (bytes[] memory wires) {
        Vm.Log[] memory logs = vm.getRecordedLogs();
        bytes32 topic = keccak256("OutboundEmitted(bytes32,uint8,bytes)");
        wires = new bytes[](logs.length);
        uint256 n;
        for (uint256 i; i < logs.length; ++i) {
            if (logs[i].emitter == address(endpoint) && logs[i].topics[0] == topic) {
                (, bytes memory wire) = abi.decode(logs[i].data, (uint8, bytes));
                wires[n++] = wire;
            }
        }
        assembly ("memory-safe") {
            mstore(wires, n)
        }
    }

    function _assertDistinctTwins(MsgType expected, uint64 firstNonce) internal view {
        bytes[] memory wires = _outbounds();
        assertEq(wires.length, 2);
        Packet memory a = PacketCodec.decode(wires[0]);
        Packet memory b = PacketCodec.decode(wires[1]);
        assertEq(uint8(a.msgType), uint8(expected));
        assertEq(a.payload, b.payload);
        assertEq(a.nonce, firstNonce);
        assertEq(b.nonce, firstNonce + 1);
        assertTrue(PacketCodec.messageIdOfWire(wires[0]) != PacketCodec.messageIdOfWire(wires[1]));
    }

    function test_IdenticalIssues_SameBlock_DistinctMessageIds() public {
        assertEq(endpoint.outboundNonce(), 0);
        vm.recordLogs();
        vm.startPrank(issuer);
        titles.issue(assetId, 1000, seller);
        titles.issue(assetId, 1000, seller);
        vm.stopPrank();
        _assertDistinctTwins(MsgType.ISSUE, 1);
        assertEq(endpoint.outboundNonce(), 2);
    }

    function test_IdenticalForcedTransfers_DistinctMessageIds() public {
        vm.prank(issuer);
        titles.issue(assetId, 100, seller);
        vm.recordLogs();
        vm.startPrank(court);
        titles.forcedTransfer(assetId, seller, buyer, 10, keccak256("res"), bytes32(0));
        titles.forcedTransfer(assetId, seller, buyer, 10, keccak256("res"), bytes32(0));
        vm.stopPrank();
        _assertDistinctTwins(MsgType.FORCED_TRANSFER, 2);
    }

    function test_IdenticalRedeemInKind_DistinctMessageIds() public {
        vm.prank(issuer);
        titles.issue(assetId, 100, seller);
        vm.recordLogs();
        vm.startPrank(court);
        titles.redeemInKind(assetId, seller, 10, keccak256("burn"));
        titles.redeemInKind(assetId, seller, 10, keccak256("burn"));
        vm.stopPrank();
        _assertDistinctTwins(MsgType.FORCED_TRANSFER, 2);
    }

    function test_ForcedTransfer_ConsumesAmountFromFlow() public {
        vm.prank(issuer);
        titles.issue(assetId, 100, seller);
        vm.prank(court);
        titles.forcedTransfer(assetId, seller, buyer, 10, keccak256("res"), bytes32(0));
        assertEq(endpoint.flowRemaining(assetId), 1_000_000 - 110);
    }

    function test_InboundReplay_Rejected() public {
        vm.prank(issuer);
        titles.issue(assetId, 100, seller);
        (bytes memory wire, bytes[] memory sigs) = _inbound(keccak256("t1"), 1);
        endpoint.submitInbound(wire, sigs);
        assertTrue(endpoint.inboundNonceUsed(1));
        vm.expectRevert(
            abi.encodeWithSelector(BridgeErrors.MessageAlreadyProcessed.selector, PacketCodec.messageIdOfWire(wire))
        );
        endpoint.submitInbound(wire, sigs);
    }

    function test_InboundReusedNonce_Rejected() public {
        vm.prank(issuer);
        titles.issue(assetId, 100, seller);
        (bytes memory wire, bytes[] memory sigs) = _inbound(keccak256("t1"), 5);
        endpoint.submitInbound(wire, sigs);
        (bytes memory other, bytes[] memory otherSigs) = _inbound(keccak256("t2"), 5);
        vm.expectRevert(abi.encodeWithSelector(BridgeErrors.NonceAlreadyUsed.selector, uint64(5)));
        endpoint.submitInbound(other, otherSigs);
    }

    function test_InboundZeroNonce_Rejected() public {
        (bytes memory wire, bytes[] memory sigs) = _inbound(keccak256("t0"), 0);
        vm.expectRevert(BridgeErrors.ZeroNonce.selector);
        endpoint.submitInbound(wire, sigs);
    }

    function test_InboundNonce_CheckedAfterQuorum() public {
        (bytes memory wire,) = _inbound(keccak256("t0"), 0);
        bytes[] memory empty;
        vm.expectRevert(BridgeErrors.InvalidQuorum.selector);
        endpoint.submitInbound(wire, empty);
    }

    function test_InboundV1_Rejected() public {
        (bytes memory wire, bytes[] memory sigs) = _inbound(keccak256("t1"), 1);
        wire[0] = 0x01;
        vm.expectRevert(abi.encodeWithSelector(CodecErrors.UnsupportedVersion.selector, uint8(1)));
        endpoint.submitInbound(wire, sigs);
    }

    function test_Nonce_SurvivesRelayerRotation() public {
        vm.prank(issuer);
        titles.issue(assetId, 100, seller);
        (bytes memory wire, bytes[] memory sigs) = _inbound(keccak256("t1"), 9);
        endpoint.submitInbound(wire, sigs);

        address[] memory newSet = new address[](3);
        newSet[0] = vm.addr(r1Pk);
        newSet[1] = vm.addr(r2Pk);
        newSet[2] = makeAddr("rNew");
        vm.prank(admin);
        endpoint.proposeRotateRelayers(newSet, 2);
        vm.warp(block.timestamp + 1 days);
        vm.prank(admin);
        endpoint.executeRotateRelayers();

        assertEq(endpoint.epoch(), 2);
        assertEq(endpoint.outboundNonce(), 1);
        vm.prank(issuer);
        titles.issue(assetId, 100, seller);
        assertEq(endpoint.outboundNonce(), 2);

        (bytes memory other, bytes[] memory otherSigs) = _inbound(keccak256("t2"), 9);
        vm.expectRevert(abi.encodeWithSelector(BridgeErrors.NonceAlreadyUsed.selector, uint64(9)));
        endpoint.submitInbound(other, otherSigs);
    }
}
