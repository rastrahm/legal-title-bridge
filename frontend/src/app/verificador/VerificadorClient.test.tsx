import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Providers } from "@/components/Providers";
import { VerificadorClient } from "./VerificadorClient";

const HOLDER =
  "0xc4596daaf354c9835802d722e528f1852d2e203dbf801838cf8c13d6eb414766";

describe("VerificadorClient", () => {
  it("prefills holder from buyer onboarding", () => {
    render(
      <Providers>
        <VerificadorClient initialHolder={HOLDER} />
      </Providers>,
    );
    expect(screen.getByTestId("id-holder")).toHaveValue(HOLDER);
  });

  it("keeps the published verified holder when holder query is invalid", () => {
    render(
      <Providers>
        <VerificadorClient initialHolder="not-a-bytes32" />
      </Providers>,
    );
    expect(screen.getByTestId("id-holder")).toHaveValue(
      "0x9ab4d66101876187d52895f554192be94efe94bd151ef02b71bed55a8bb81fd6",
    );
  });

  it("opens with the published verified holder when holder query is absent", () => {
    render(
      <Providers>
        <VerificadorClient />
      </Providers>,
    );
    expect(screen.getByTestId("id-holder")).toHaveValue(
      "0x9ab4d66101876187d52895f554192be94efe94bd151ef02b71bed55a8bb81fd6",
    );
  });

  it("translates the EIP-712 preview when locale is EN", async () => {
    const user = userEvent.setup();
    render(
      <Providers>
        <VerificadorClient />
      </Providers>,
    );
    await user.click(screen.getByRole("button", { name: "EN" }));
    const preview = screen.getByTestId("eip712-preview");
    expect(preview).toHaveTextContent(/Preview/i);
    expect(preview).toHaveTextContent(/Country/i);
    expect(preview).toHaveTextContent(/Investor/i);
    expect(preview).toHaveTextContent(/Expires/i);
    expect(preview).toHaveTextContent(/Certification/i);
    expect(preview).not.toHaveTextContent(/Vista previa/);
    expect(preview).not.toHaveTextContent(/País/);
  });
});
