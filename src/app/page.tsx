"use client";

import { useState, useMemo, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { 
  Download, 
  Printer, 
  QrCode, 
  Wallet, 
  Info,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Loader2
} from "lucide-react";
import { isValidStellarAddress, generateSep7PayUri, PaymentParams } from "@/lib/stellar";

export default function Home() {
  const [params, setParams] = useState<PaymentParams>({
    destination: "",
    amount: "",
    assetCode: "XLM",
    assetIssuer: "",
    memo: "",
    memoType: "MEMO_TEXT",
    senderPhone: "",
    receiverPhone: "",
  });

  const [isAssetCustom, setIsAssetCustom] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const qrRef = useRef<SVGSVGElement>(null);

  const isValidAddress = useMemo(() => {
    if (!params.destination) return true; // Don't show error for empty
    return isValidStellarAddress(params.destination);
  }, [params.destination]);

  const sep7Uri = useMemo(() => {
    if (!params.destination || !isValidStellarAddress(params.destination)) return "";
    return generateSep7PayUri(params);
  }, [params]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: value }));
    // Reset registration if phone numbers or destination change
    if (name === "senderPhone" || name === "receiverPhone" || name === "destination") {
      setRegistrationSuccess(false);
    }
  };

  const registerSms = async () => {
    if (!params.senderPhone && !params.receiverPhone) return;
    
    setIsRegistering(true);
    try {
      const res = await fetch("/api/register-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderPhone: params.senderPhone,
          receiverPhone: params.receiverPhone,
          destination: params.destination,
        }),
      });
      
      const data = await res.json();
      if (data.memoId) {
        setParams(prev => ({
          ...prev,
          memo: data.memoId.toString(),
          memoType: "MEMO_ID"
        }));
        setRegistrationSuccess(true);
      }
    } catch (error) {
      console.error("Failed to register SMS:", error);
      alert("Failed to register SMS notifications. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleAssetToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const custom = e.target.checked;
    setIsAssetCustom(custom);
    setParams(prev => ({ 
      ...prev, 
      assetCode: custom ? "" : "XLM",
      assetIssuer: ""
    }));
  };

  const downloadQR = () => {
    if (!qrRef.current) return;
    const svgData = new XMLSerializer().serializeToString(qrRef.current);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = 1000;
      canvas.height = 1000;
      ctx?.drawImage(img, 0, 0, 1000, 1000);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = "stellar-payment-qr.png";
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const printQR = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-6 px-4 sm:px-8 mb-8 no-print">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <QrCode className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Stellar Print-Pay</h1>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            SEP-7 Compliant Payment Generator
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Form Column */}
          <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 no-print">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              Payment Details
            </h2>

            <div className="space-y-5">
              {/* Destination */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Recipient Stellar Address
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="destination"
                    value={params.destination}
                    onChange={handleInputChange}
                    placeholder="G..."
                    className={`w-full p-3 rounded-lg border outline-none transition-all ${
                      isValidAddress 
                        ? 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100' 
                        : 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                    }`}
                  />
                  {params.destination && (
                    <div className="absolute right-3 top-3">
                      {isValidAddress ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  )}
                </div>
                {!isValidAddress && (
                  <p className="text-xs text-red-500 mt-1">Invalid Stellar public key</p>
                )}
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Amount (Optional)
                </label>
                <input
                  type="number"
                  name="amount"
                  value={params.amount}
                  onChange={handleInputChange}
                  placeholder="e.g. 10.5"
                  step="any"
                  className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>

              {/* Asset Type */}
              <div className="flex items-center gap-2 py-2">
                <input
                  type="checkbox"
                  id="assetToggle"
                  checked={isAssetCustom}
                  onChange={handleAssetToggle}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <label htmlFor="assetToggle" className="text-sm font-medium text-slate-700 cursor-pointer">
                  Use custom asset (non-XLM)
                </label>
              </div>

              {isAssetCustom && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Asset Code
                    </label>
                    <input
                      type="text"
                      name="assetCode"
                      value={params.assetCode}
                      onChange={handleInputChange}
                      placeholder="e.g. USDC"
                      className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Issuer Address
                    </label>
                    <input
                      type="text"
                      name="assetIssuer"
                      value={params.assetIssuer}
                      onChange={handleInputChange}
                      placeholder="G..."
                      className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              )}

              {/* Memo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Memo
                  </label>
                  <input
                    type="text"
                    name="memo"
                    value={params.memo}
                    onChange={handleInputChange}
                    placeholder="Optional note"
                    className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Memo Type
                  </label>
                  <select
                    name="memoType"
                    value={params.memoType}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="MEMO_TEXT">Text</option>
                    <option value="MEMO_ID">ID</option>
                    <option value="MEMO_HASH">Hash</option>
                    <option value="MEMO_RETURN">Return</option>
                  </select>
                </div>
              </div>

              {/* SMS Notifications */}
              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-md font-semibold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                  SMS Notifications (Post-Payment)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Sender Mobile (e.g. +1234...)
                    </label>
                    <input
                      type="tel"
                      name="senderPhone"
                      value={params.senderPhone}
                      onChange={handleInputChange}
                      placeholder="+1..."
                      className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Receiver Mobile (e.g. +1234...)
                    </label>
                    <input
                      type="tel"
                      name="receiverPhone"
                      value={params.receiverPhone}
                      onChange={handleInputChange}
                      placeholder="+1..."
                      className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {(params.senderPhone || params.receiverPhone) && (
                  <button
                    onClick={registerSms}
                    disabled={isRegistering || !isValidAddress || !params.destination}
                    className={`w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                      registrationSuccess 
                        ? 'bg-green-100 text-green-700 border border-green-200' 
                        : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    {isRegistering ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : registrationSuccess ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <MessageSquare className="w-5 h-5" />
                    )}
                    {registrationSuccess ? "Notifications Registered!" : "Enable SMS Notifications"}
                  </button>
                )}
                {registrationSuccess && (
                  <p className="text-xs text-green-600 mt-2 text-center">
                    A unique Memo ID has been generated for this notification.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Preview Column */}
          <section className="flex flex-col gap-6 print:m-0">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[400px] text-center print:border-none print:shadow-none print:p-0">
              {sep7Uri ? (
                <>
                  <div className="bg-white p-4 rounded-xl shadow-inner border border-slate-100 mb-6">
                    <QRCodeSVG 
                      value={sep7Uri} 
                      size={240} 
                      level="H" 
                      includeMargin={false}
                      ref={qrRef}
                    />
                  </div>
                  <div className="space-y-2 mb-8 no-print">
                    <p className="text-xl font-bold text-slate-900">Scan to Pay</p>
                    <p className="text-sm text-slate-500 max-w-xs mx-auto">
                      Scan this QR code with LOBSTR, Vibrant, or any SEP-7 compatible Stellar wallet.
                    </p>
                  </div>
                  <div className="w-full border-t border-slate-100 pt-6 no-print">
                    <div className="flex flex-wrap justify-center gap-3">
                      <button 
                        onClick={downloadQR}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors shadow-md shadow-blue-100"
                      >
                        <Download className="w-4 h-4" />
                        Download PNG
                      </button>
                      <button 
                        onClick={printQR}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors"
                      >
                        <Printer className="w-4 h-4" />
                        Print Page
                      </button>
                    </div>
                  </div>

                  {/* Print-only details */}
                  <div className="hidden print:block mt-8 text-left border-t pt-4 w-full">
                    <p className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">Transaction Details</p>
                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                      <p className="text-slate-500">Destination:</p>
                      <p className="font-mono text-slate-900 break-all">{params.destination.slice(0, 10)}...{params.destination.slice(-10)}</p>
                      <p className="text-slate-500">Amount:</p>
                      <p className="font-bold text-slate-900">{params.amount || "Any"} {params.assetCode}</p>
                      {params.memo && (
                        <>
                          <p className="text-slate-500">Memo:</p>
                          <p className="text-slate-900">{params.memo}</p>
                        </>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-slate-400 gap-4 no-print">
                  <div className="w-32 h-32 bg-slate-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-200">
                    <QrCode className="w-12 h-12 opacity-20" />
                  </div>
                  <p className="text-sm font-medium">Enter a valid address to generate QR</p>
                </div>
              )}
            </div>

            {/* Print Help/Footer */}
            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 no-print">
              <div className="flex items-start gap-4">
                <Wallet className="w-6 h-6 text-blue-600 mt-1 shrink-0" />
                <div>
                  <h3 className="text-blue-900 font-bold mb-1">Print & Display</h3>
                  <p className="text-sm text-blue-700 leading-relaxed">
                    Once generated, you can print this page directly or download the QR code to use in newspapers, flyers, or bulletins. The high-resolution QR code ensures scanning works even on physical prints.
                  </p>
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-slate-400 text-xs border-t border-slate-200 no-print">
        <p>© 2026 Stellar Print-Pay. Built for the Stellar Ecosystem.</p>
      </footer>

      {/* Global Print Styles */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
