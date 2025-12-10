
import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { Button } from '@/components/ui/button';
import { Camera, CameraOff } from 'lucide-react';

interface CameraScannerProps {
  onScan: (result: string) => void;
  isActive: boolean;
  onToggle: () => void;
}

export const CameraScanner = ({ onScan, isActive, onToggle }: CameraScannerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [codeReader, setCodeReader] = useState<BrowserMultiFormatReader | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    setCodeReader(reader);

    return () => {
      reader.reset();
    };
  }, []);

  useEffect(() => {
    if (!codeReader || !videoRef.current) return;

    if (isActive) {
      startScanning();
    } else {
      stopScanning();
    }

    return () => {
      stopScanning();
    };
  }, [isActive, codeReader]);

  const startScanning = async () => {
    if (!codeReader || !videoRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Utilise la caméra arrière sur mobile
      });
      
      videoRef.current.srcObject = stream;
      setHasPermission(true);

      codeReader.decodeFromVideoDevice(undefined, videoRef.current, (result, error) => {
        if (result) {
          onScan(result.getText());
          stopScanning();
          onToggle();
        }
      });
    } catch (error) {
      console.error('Erreur d\'accès à la caméra:', error);
      setHasPermission(false);
    }
  };

  const stopScanning = () => {
    if (!codeReader) return;

    codeReader.reset();
    
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  if (hasPermission === false) {
    return (
      <div className="text-center p-4 bg-red-50 rounded-lg">
        <Camera className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p className="text-sm text-red-700">
          Impossible d'accéder à la caméra. Veuillez autoriser l'accès à la caméra dans les paramètres de votre navigateur.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <video
          ref={videoRef}
          className={`w-full h-64 bg-gray-900 rounded-lg ${isActive ? 'block' : 'hidden'}`}
          autoPlay
          playsInline
        />
        {!isActive && (
          <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <Camera className="w-12 h-12 text-gray-400" />
          </div>
        )}
      </div>
      
      <Button
        onClick={onToggle}
        variant={isActive ? "destructive" : "default"}
        className="w-full"
      >
        {isActive ? (
          <>
            <CameraOff className="w-4 h-4 mr-2" />
            Arrêter le scanner
          </>
        ) : (
          <>
            <Camera className="w-4 h-4 mr-2" />
            Démarrer le scanner
          </>
        )}
      </Button>
      
      {isActive && (
        <div className="p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700 text-center">
            Pointez la caméra vers un code-barres pour le scanner automatiquement
          </p>
        </div>
      )}
    </div>
  );
};
