import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Shield, KeyRound, Copy, Check, Info, FileText } from 'lucide-react';

// --- Encryption Logic ---
const encryptText = (text: string, key: string) => {
  if (!text) return '';
  if (!key) return text;
  try {
    const textBytes = new TextEncoder().encode(text);
    const keyBytes = new TextEncoder().encode(key);
    const encryptedBytes = new Uint8Array(textBytes.length);

    for (let i = 0; i < textBytes.length; i++) {
      encryptedBytes[i] = textBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    let binary = '';
    for (let i = 0; i < encryptedBytes.byteLength; i++) {
      binary += String.fromCharCode(encryptedBytes[i]);
    }
    return btoa(binary);
  } catch (e) {
    return '';
  }
};

const decryptText = (base64: string, key: string) => {
  if (!base64) return '';
  if (!key) return base64;
  try {
    const binary = atob(base64);
    const encryptedBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      encryptedBytes[i] = binary.charCodeAt(i);
    }

    const keyBytes = new TextEncoder().encode(key);
    const decryptedBytes = new Uint8Array(encryptedBytes.length);

    for (let i = 0; i < encryptedBytes.length; i++) {
      decryptedBytes[i] = encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    return new TextDecoder().decode(decryptedBytes);
  } catch (e) {
    return '--- النص المشفر غير صالح أو المفتاح خاطئ ---';
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'encrypt' | 'decrypt'>('encrypt');
  
  // Encrypt State
  const [textToEncrypt, setTextToEncrypt] = useState('');
  const [encryptKey, setEncryptKey] = useState('');
  const [encryptedResult, setEncryptedResult] = useState('');

  // Decrypt State
  const [textToDecrypt, setTextToDecrypt] = useState('');
  const [decryptKey, setDecryptKey] = useState('');
  const [decryptedResult, setDecryptedResult] = useState('');

  // Copy State
  const [copied, setCopied] = useState<'encrypt' | 'decrypt' | null>(null);

  // Auto-update results when inputs change
  useEffect(() => {
    setEncryptedResult(encryptText(textToEncrypt, encryptKey));
  }, [textToEncrypt, encryptKey]);

  useEffect(() => {
    setDecryptedResult(decryptText(textToDecrypt, decryptKey));
  }, [textToDecrypt, decryptKey]);

  const handleCopy = async (text: string, type: 'encrypt' | 'decrypt') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30 flex flex-col" dir="rtl">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <Shield className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-l from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                كابكيك
              </h1>
              <p className="text-xs text-zinc-400 font-medium">تشفير النصوص بأمان</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Mobile First Container */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-6 flex flex-col gap-6">
        
        {/* Tabs */}
        <div className="flex p-1 bg-zinc-900 rounded-xl border border-zinc-800 shadow-inner">
          <button
            onClick={() => setActiveTab('encrypt')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
              activeTab === 'encrypt'
                ? 'bg-zinc-800 text-emerald-400 shadow-sm border border-zinc-700/50'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
            }`}
          >
            <Lock className="w-4 h-4" />
            تشفير
          </button>
          <button
            onClick={() => setActiveTab('decrypt')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
              activeTab === 'decrypt'
                ? 'bg-zinc-800 text-emerald-400 shadow-sm border border-zinc-700/50'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
            }`}
          >
            <Unlock className="w-4 h-4" />
            فك التشفير
          </button>
        </div>

        {/* Encrypt Section */}
        {activeTab === 'encrypt' && (
          <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Input Text */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <FileText className="w-4 h-4 text-zinc-500" />
                النص الأصلي
              </label>
              <textarea
                value={textToEncrypt}
                onChange={(e) => setTextToEncrypt(e.target.value)}
                placeholder="اكتب النص الذي تريد تشفيره هنا..."
                className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all resize-none text-sm leading-relaxed"
              />
            </div>

            {/* Key */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-zinc-500" />
                مفتاح التشفير (كلمة السر)
              </label>
              <input
                type="text"
                value={encryptKey}
                onChange={(e) => setEncryptKey(e.target.value)}
                placeholder="أدخل كلمة سر قوية..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all text-sm font-mono"
              />
            </div>

            {/* Result */}
            <div className="space-y-2 pt-2">
              <label className="text-sm font-medium text-emerald-400 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                النص المشفر (النتيجة)
              </label>
              <div className="relative group">
                <textarea
                  readOnly
                  value={encryptedResult}
                  placeholder="سيظهر النص المشفر هنا..."
                  className="w-full h-32 bg-zinc-950 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-500 placeholder:text-zinc-700 focus:outline-none transition-all resize-none text-sm font-mono break-all"
                />
                {encryptedResult && (
                  <button
                    onClick={() => handleCopy(encryptedResult, 'encrypt')}
                    className="absolute bottom-3 left-3 p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/20 transition-all"
                    title="نسخ النص"
                  >
                    {copied === 'encrypt' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Decrypt Section */}
        {activeTab === 'decrypt' && (
          <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Input Text */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-zinc-500" />
                النص المشفر
              </label>
              <textarea
                value={textToDecrypt}
                onChange={(e) => setTextToDecrypt(e.target.value)}
                placeholder="الصق النص المشفر هنا..."
                className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all resize-none text-sm font-mono break-all"
              />
            </div>

            {/* Key */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-zinc-500" />
                مفتاح فك التشفير (كلمة السر)
              </label>
              <input
                type="text"
                value={decryptKey}
                onChange={(e) => setDecryptKey(e.target.value)}
                placeholder="أدخل كلمة السر المستخدمة في التشفير..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all text-sm font-mono"
              />
            </div>

            {/* Result */}
            <div className="space-y-2 pt-2">
              <label className="text-sm font-medium text-emerald-400 flex items-center gap-2">
                <Unlock className="w-4 h-4" />
                النص الأصلي (النتيجة)
              </label>
              <div className="relative group">
                <textarea
                  readOnly
                  value={decryptedResult}
                  placeholder="سيظهر النص الأصلي هنا..."
                  className={`w-full h-32 bg-zinc-950 border rounded-xl px-4 py-3 focus:outline-none transition-all resize-none text-sm leading-relaxed ${
                    decryptedResult.includes('--- النص المشفر غير صالح')
                      ? 'border-red-500/20 text-red-400'
                      : 'border-emerald-500/20 text-emerald-400'
                  }`}
                />
                {decryptedResult && !decryptedResult.includes('--- النص المشفر غير صالح') && (
                  <button
                    onClick={() => handleCopy(decryptedResult, 'decrypt')}
                    className="absolute bottom-3 left-3 p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/20 transition-all"
                    title="نسخ النص"
                  >
                    {copied === 'decrypt' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-auto pt-8 pb-4">
          <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-2 text-zinc-300">
              <Info className="w-4 h-4 text-cyan-400" />
              ملاحظة هامة
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              يتم تشفير وفك تشفير النصوص محلياً على جهازك (في المتصفح). لا يتم إرسال أي نصوص أو كلمات سر إلى أي خوادم خارجية، مما يضمن خصوصيتك التامة.
            </p>
          </div>
          
          <div className="mt-8 text-center">
            <span className="text-zinc-600 text-sm font-bold tracking-[0.2em]">AR</span>
          </div>
        </div>

      </main>
    </div>
  );
}
