import React, { useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { ticketService } from '../services/api';
import '../styles/Scanner.css';

export const ScannerPage: React.FC = () => {
  const [message, setMessage] = useState('');
  const [isScanning, setIsScanning] = useState(true);

  const handleScan = async (decodedText: string) => {
    setIsScanning(false);

    try {
      const result = await ticketService.scanTicket(decodedText);
      setMessage(`Ticket scanné avec succès! ${result.ticket.buyer.name}`);
    } catch (error: any) {
      setMessage(`Erreur: ${error.response?.data?.message || 'Erreur lors du scan'}`);
    }
  };

  React.useEffect(() => {
    if (!isScanning) return;

    const scanner = new Html5QrcodeScanner('qr-reader', {
      fps: 10,
      qrbox: { width: 250, height: 250 },
    }, false);

    scanner.render(
      (decodedText) => {
        handleScan(decodedText);
        scanner.clear();
      },
      (error) => {
        console.log(error);
      }
    );

    return () => {
      scanner.clear();
    };
  }, [isScanning]);

  return (
    <div className="scanner-container">
      <h1>Scanner un ticket</h1>
      
      {isScanning ? (
        <div className="scanner-box">
          <div id="qr-reader"></div>
        </div>
      ) : (
        <div className="message-box">
          <p className={message.includes('succès') ? 'success' : 'error'}>
            {message}
          </p>
          <button 
            className="btn-primary"
            onClick={() => {
              setIsScanning(true);
              setMessage('');
            }}
          >
            Scanner un autre ticket
          </button>
        </div>
      )}
    </div>
  );
};
