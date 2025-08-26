import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import QRCode from "qrcode.react";

// Simple UI replacements instead of shadcn/ui
const Input = (props) => <input {...props} className="border p-2 w-full rounded-lg" />;
const Button = ({ children, ...props }) => (
  <button {...props} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 w-full">
    {children}
  </button>
);
const Card = ({ children }) => <div className="bg-white shadow-lg rounded-2xl w-full max-w-lg">{children}</div>;
const CardContent = ({ children }) => <div className="p-6 space-y-4">{children}</div>;

export default function UrlShortener() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("shortHistory")) || [];
    setHistory(stored);
  }, []);

  const shortenUrl = async () => {
    if (!url) return;
    setLoading(true);
    try {
      // Using is.gd free API
      const res = await fetch(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`);
      const data = await res.text();
      setShortUrl(data);
      const updated = [{ long: url, short: data }, ...history];
      setHistory(updated);
      localStorage.setItem("shortHistory", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
      alert("Failed to shorten URL");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
      <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold mb-6">
        React URL Shortener
      </motion.h1>

      <Card>
        <CardContent>
          <Input
            placeholder="Enter your long URL here..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <Button onClick={shortenUrl} disabled={loading}>
            {loading ? "Shortening..." : "Shorten URL"}
          </Button>

          {shortUrl && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-2">
              <p className="text-lg font-medium">Short URL:</p>
              <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                {shortUrl}
              </a>
              <div className="flex justify-center">
                <QRCode value={shortUrl} size={128} />
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {history.length > 0 && (
        <div className="mt-8 w-full max-w-lg">
          <h2 className="text-xl font-semibold mb-4">History</h2>
          <div className="space-y-2">
            {history.map((h, idx) => (
              <div key={idx} className="p-3 bg-white shadow rounded-xl flex flex-col">
                <span className="truncate text-gray-700">{h.long}</span>
                <a href={h.short} target="_blank" rel="noopener noreferrer" className="text-blue-500">
                  {h.short}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
