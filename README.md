# AbotKamay

**Empowering physical print media with instant, traceable Stellar payments and real-time SMS confirmations.**

## Tracks
*   Payments & Remittances
*   Tools & Infrastructure
*   Social Impact (Donations/Charity)

## Problem It Solves
Newspapers, posters, and church bulletins are traditionally static. They can display a request for a donation or payment, but they cannot facilitate the transaction instantly. This creates a "friction gap" where a potential donor might see a poster but forget to pay later. **AbotKamay** bridges this gap by turning static text into scanable, actionable, and traceable QR codes.

## How it Uses Stellar (SEP-7)
AbotKamay leverages the **SEP-7** (Stellar Ecosystem Proposal 7) standard to generate `web+stellar:pay` URIs. 
*   **Interoperability**: Any SEP-7 compatible mobile wallet (like LOBSTR, Vibrant, or Keybase) can scan the generated QR code to immediately populate a payment screen.
*   **Traceability**: The application uses 64-bit **Memo IDs** to link an on-chain Stellar transaction to off-chain data. This allows the system to identify exactly which payment corresponds to which user-requested SMS notification.
*   **Asset Support**: It supports both native XLM and custom assets (like USDC), enabling regulated and stable payments.

## Github Repository
[ ] (Leave blank)

## Network and Deployment
*   **Network**: Stellar Testnet (configured for easy switch to Public Network).
*   **Framework**: Next.js 15+ (App Router).
*   **Styling**: Tailwind CSS v4.
*   **Infrastructure**: 
    *   **Upstash Redis**: Used for temporary storage of pending notification mappings (Memo ID -> Phone Numbers).
    *   **Twilio**: SMS Gateway for real-time transaction alerts.
    *   **Vercel**: Recommended for deployment of the Next.js full-stack application.

## Setup and Installation

1.  **Clone the project** and navigate to the directory.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Configure Environment Variables**:
    Create a `.env` file (refer to `.env.example`) and add your credentials:
    ```env
    UPSTASH_REDIS_REST_URL=your_redis_url
    UPSTASH_REDIS_REST_TOKEN=your_redis_token
    TWILIO_ACCOUNT_SID=your_twilio_sid
    TWILIO_AUTH_TOKEN=your_twilio_token
    TWILIO_PHONE_NUMBER=your_twilio_number
    ```
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
5.  **Access the App**: Open [http://localhost:3000](http://localhost:3000).

## Team
*   **tambayNgOrtigasAvenue** (GitHub)

## Known Limitations and Future Improvements
### Known Limitations
*   **Manual Watcher**: Currently, the Stellar watcher is an API endpoint (`/api/watcher`) that requires polling or a manual trigger.
*   **Static Expiration**: Redis keys for pending notifications are set to expire in 24 hours.

### Future Improvements
*   **Automated Cron Watcher**: Implement Vercel Cron Jobs to trigger the `/api/watcher` every minute automatically.
*   **Receipt Generation**: Allow users to download a PDF receipt after the transaction is confirmed.
*   **Merchant Dashboard**: A view for receivers to track all incoming payments generated through their QR codes in real-time.
*   **Multi-Asset Discovery**: Automatically fetch asset details via Horizon to simplify custom asset input.
