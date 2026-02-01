import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { ticketService } from '../services/api';
import '../styles/Scanner.css';

interface EntryPoint {
  id: number;
  name: string;
  event: {
    id: number;
    title: string;
  };
}

export const ScannerPage: React.FC = () => {
  const [message, setMessage] = useState('');
  const [isScanning, setIsScanning] = useState(true);
  const [direction, setDirection] = useState<'IN' | 'OUT'>('IN');
  const [entryPoints, setEntryPoints] = useState<EntryPoint[]>([]);
  const [selectedEntryPoint, setSelectedEntryPoint] = useState<number | null>(null);

  useEffect(() => {
    fetchMyEntryPoints();
  }, []);

  const fetchMyEntryPoints = async () => {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (!userStr) return;

      const user = JSON.parse(userStr);
      const response = await fetch(`http://localhost:5000/api/agents/agents/${user.id}/permissions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const permissions = await response.json();
        const points = permissions.map((p: any) => ({
          id: p.entryPoint.id,
          name: p.entryPoint.name,
          event: p.entryPoint.event,
        }));
        setEntryPoints(points);
        if (points.length > 0) {
          setSelectedEntryPoint(points[0].id);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des points d\'entrée');
    }
  };

  const handleScan = async (decodedText: string) => {
    setIsScanning(false);

    try {
      const result = await ticketService.scanTicket(
        decodedText, 
        direction, 
        selectedEntryPoint ? selectedEntryPoint.toString() : undefined
      );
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
  }, [isScanning, direction, selectedEntryPoint]);

  return (
    <div className="scanner-container">
      <h1>Scanner un ticket</h1>
      
      {entryPoints.length > 0 && (
        <div className="scanner-entry-point">
          <label htmlFor="entryPoint">Point d'Entrée</label>
          <select
            id="entryPoint"
            value={selectedEntryPoint || ''}
            onChange={(e) => setSelectedEntryPoint(Number(e.target.value))}
            disabled={!isScanning}
          >
            {entryPoints.map((ep) => (
              <option key={ep.id} value={ep.id}>
                {ep.name} - {ep.event.title}
              </option>
            ))}
          </select>
        </div>
      )}
      
      <div className="scanner-direction">
        <label htmlFor="direction">Direction</label>
        <select
          id="direction"
          value={direction}
          onChange={(e) => setDirection(e.target.value as 'IN' | 'OUT')}
          disabled={!isScanning}
        >
          <option value="IN">Entrée</option>
          <option value="OUT">Sortie</option>
        </select>
      </div>
      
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
