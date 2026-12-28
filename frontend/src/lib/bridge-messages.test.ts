import { describe, expect, it } from "vitest";

import { createDemoState } from "@/lib/demo/store";

import { t } from "@/lib/i18n";

import {
  buildNetworkRows,
  messageStatusLabel,
  messageTypeLabel,
  selectedRowForStep,
  shortenMessageId,
} from "./bridge-messages";

describe("buildNetworkRows", () => {
  const demo = createDemoState();

  it("uses demo messages in E2E so msg-signed / msg-delivered stay visible", () => {
    const rows = buildNetworkRows({
      e2eLab: true,
      demoMessages: demo.messages,
      relayerMessages: [
        { messageId: "relayer-should-not-win", status: "seen" },
      ],
    });
    expect(rows.every((r) => r.source === "demo")).toBe(true);
    expect(rows.some((r) => r.status === "signed")).toBe(true);
    expect(rows.some((r) => r.status === "delivered")).toBe(true);
  });

  it("prefers relayer rows when the informed list is non-empty", () => {
    const rows = buildNetworkRows({
      e2eLab: false,
      demoMessages: demo.messages,
      relayerMessages: [
        {
          messageId: "0xabc",
          status: "failed",
          direction: "sol_to_eth",
          msgType: "ISSUE",
          quorum: "1/3",
          txHash: "0xdef",
        },
      ],
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.source).toBe("relayer");
    expect(rows[0]?.rejected).toBe(true);
    expect(rows[0]?.direction).toBe("sol_to_eth");
  });

  it("falls back to historical evidence when the relayer list is empty", () => {
    const rows = buildNetworkRows({
      e2eLab: false,
      demoMessages: demo.messages,
      relayerMessages: [],
    });
    expect(rows[0]?.source).toBe("evidence");
    expect(rows.some((r) => r.rejected)).toBe(true);
    expect(rows.some((r) => r.messageId?.includes("demo"))).toBe(false);
    const replay = rows.find((r) => r.rejected);
    expect(replay?.hash).toBe(
      "0x7cf6e22810ed81dbebff7748654fe98f8851e1455c5861efefb6afbc3f5a38a6",
    );
    expect(replay?.href).toContain(
      "0x7cf6e22810ed81dbebff7748654fe98f8851e1455c5861efefb6afbc3f5a38a6",
    );
  });

  it("fills relayer defaults and treats null messages as evidence", () => {
    const sparse = buildNetworkRows({
      e2eLab: false,
      demoMessages: demo.messages,
      relayerMessages: [{}],
    });
    expect(sparse[0]?.messageId).toBeNull();
    expect(sparse[0]?.direction).toBeNull();
    expect(sparse[0]?.hash).toBeNull();
    expect(sparse[0]?.status).toBe("seen");

    const fallback = buildNetworkRows({
      e2eLab: false,
      demoMessages: demo.messages,
      relayerMessages: null,
    });
    expect(fallback[0]?.source).toBe("evidence");
  });

  it("gives every evidence row a unique key", () => {
    const rows = buildNetworkRows({
      e2eLab: false,
      demoMessages: [],
      relayerMessages: null,
      locale: "en",
    });
    expect(new Set(rows.map((r) => r.key)).size).toBe(rows.length);
    expect(selectedRowForStep(rows, 7)).toBe("evidence:inboundReplay");
    expect(selectedRowForStep([], 7)).toBeNull();
    expect(selectedRowForStep(rows, 8)).toBe("evidence:issueScript");
    const live = rows.map((r) => ({ ...r, key: `live:${r.key}` }));
    expect(selectedRowForStep(live, 8)).toBe("live:evidence:issueScript");
  });

  it("translates statuses in both languages", () => {
    const es = t("es");
    const en = t("en");
    expect(messageStatusLabel(es, "seen")).toBe("visto");
    expect(messageStatusLabel(es, "signed")).toBe("firmado");
    expect(messageStatusLabel(es, "delivered")).toBe("entregado");
    expect(messageStatusLabel(es, "failed")).toBe("fallido");
    expect(messageStatusLabel(en, "failed")).toBe("failed");
    for (const s of ["rejected", "emitted", "escrowed", "adjusted", "recorded"]) {
      expect(messageStatusLabel(es, s)).not.toBe(s);
    }
    expect(messageStatusLabel(es, "other")).toBe("other");
    expect(messageTypeLabel(es, "ADJUSTMENT")).toBe("AJUSTE");
    expect(messageTypeLabel(es, "ISSUE")).toBe("ISSUE");
    expect(messageTypeLabel(es, "CREATE")).toBe("ALTA");
    expect(messageTypeLabel(es, "CERTIFY")).toBe("CERTIFICACIÓN");
  });

  it("shortens long ids for the table", () => {
    expect(shortenMessageId("short")).toBe("short");
    expect(shortenMessageId("0xaaaaaaaaaaaaaaaaaaaaaaaa")).toContain("…");
  });
});
