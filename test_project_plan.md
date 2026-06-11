# Implementation Plan: SEP-7 QR Payment Generator

## Background & Motivation
Newspapers, posters, and church bulletins cannot carry interactive "pay/donate here" actions because print is static. This application solves this by generating SEP-7 (`web+stellar:pay`) URIs and rendering them as printable QR codes. Users can scan these codes with any compatible Stellar mobile wallet (like LOBSTR or Vibrant) to initiate a payment or donation instantly.

## Scope & Impact
*   **Target Audience**: Charities, event organizers, and physical merchants.
*   **App Features**:
    *   Form to input payment details (Destination Address, Amount, Asset Code, Memo).
    *   Real-time generation of the SEP-7 URI.
    *   Live QR Code rendering.
    *   Print-friendly layout (or ability to download the QR code).
*   **Impact**: Enables seamless bridge from physical print to on-chain Stellar transactions.

## Proposed Solution
*   **Framework**: Next.js (App Router)
*   **Styling**: Tailwind CSS
*   **Libraries**:
    *   `qrcode.react` (or similar) to generate the QR code SVG/Canvas.
    *   `@stellar/stellar-sdk` to validate Stellar public keys before generation.
*   **Architecture**: A purely client-side Next.js page (using `"use client"`) that constructs the URI dynamically as the user types.

### The SEP-7 URI Structure
We will target the `pay` operation:
`web+stellar:pay?destination=...&amount=...&asset_code=...&asset_issuer=...&memo=...`

## Alternatives Considered
*   **Vite + React**: Lighter alternative, but user specifically requested Next.js for potential future extensibility.
*   **Vanilla CSS**: Rejected in favor of Tailwind CSS for faster prototyping and utility-first styling as per user preference.

## Phased Implementation Plan

### Phase 1: Project Setup
1.  Initialize the Next.js project with Tailwind CSS in the workspace.
2.  Install dependencies: `npm install qrcode.react @stellar/stellar-sdk lucide-react` (for icons).

### Phase 2: Core Logic & Validation
1.  Create a utility function to construct the SEP-7 URI from form inputs.
2.  Implement Stellar address validation using `StellarSdk.Keypair.fromPublicKey(address)` to ensure users don't generate QR codes for invalid destinations.

### Phase 3: UI Development
1.  Build a responsive layout with Tailwind CSS.
    *   **Left Column**: Input form (Destination, Amount, Asset toggle [XLM vs Custom], Memo).
    *   **Right Column**: Live Preview card displaying the QR Code and a summary of the payment.
2.  Integrate the `qrcode.react` component to render the `web+stellar:pay` URI.
3.  Add "Print Preview" or "Download PNG" functionality for the QR code.

## Verification & Testing
1.  **Form Validation**: Verify that invalid Stellar addresses show an error and prevent QR generation.
2.  **URI Correctness**: Inspect the generated URI string to ensure special characters in memos are URL-encoded.
3.  **Real-world Scan**: Scan the rendered QR code with a live Stellar wallet (e.g., LOBSTR) to verify it correctly parses the payment request and populates the transaction details.

## Migration & Rollback
Since this is a greenfield starter application, no legacy data migration is required. If the Next.js setup causes issues, the project can be quickly reset and re-initialized.
