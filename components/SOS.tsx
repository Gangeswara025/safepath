'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle, MapPin, Mic, CheckCircle, XCircle, Loader2, Shield, Volume2, X } from 'lucide-react';

// Types
interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

interface EmergencyContact {
  whatsapp: string;
  email: string;
  sms: string;
}

interface UseGeolocationReturn {
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
  getCurrentLocation: () => Promise<LocationData>;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
}

interface UseAudioRecorderReturn {
  isRecording: boolean;
  audioBlob: Blob | null;
  audioUrl: string | null;
  error: string | null;
  hasPermission: boolean;
  timeLeft: number;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  requestPermission: () => Promise<boolean>;
}

type SOSState = 'idle' | 'getting-location' | 'recording' | 'sending' | 'success' | 'error';

interface SOSProps {
  onClose: () => void;
}

// Hooks
function useGeolocation(): UseGeolocationReturn {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  const checkPermission = useCallback(async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return false;
    }

    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      const permitted = result.state === 'granted';
      setHasPermission(permitted);
      return permitted;
    } catch (err) {
      return true;
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return false;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        () => {
          setHasPermission(true);
          resolve(true);
        },
        (err) => {
          setError(getLocationErrorMessage(err.code));
          setHasPermission(false);
          resolve(false);
        },
        { timeout: 5000 }
      );
    });
  }, []);

  const getCurrentLocation = useCallback(async (): Promise<LocationData> => {
    if (!navigator.geolocation) {
      throw new Error('Geolocation is not supported by this browser');
    }

    setIsLoading(true);
    setError(null);

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const locationData: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          };
          setLocation(locationData);
          setIsLoading(false);
          setHasPermission(true);
          resolve(locationData);
        },
        (err) => {
          const errorMessage = getLocationErrorMessage(err.code);
          setError(errorMessage);
          setIsLoading(false);
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  }, []);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    location,
    isLoading,
    error,
    getCurrentLocation,
    hasPermission,
    requestPermission,
  };
}

function useAudioRecorder(duration: number = 5000): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [timeLeft, setTimeLeft] = useState(duration / 1000);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  const checkPermission = useCallback(async () => {
    try {
      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      const permitted = result.state === 'granted';
      setHasPermission(permitted);
      return permitted;
    } catch (err) {
      return false;
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setHasPermission(true);
      setError(null);
      return true;
    } catch (err) {
      const error = err as Error;
      setError(getMicrophoneErrorMessage(error.name));
      setHasPermission(false);
      return false;
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });
      
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });
      
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm;codecs=opus' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setIsRecording(false);
        
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setHasPermission(true);
      setTimeLeft(duration / 1000);
      
      countdownRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (countdownRef.current) {
              clearInterval(countdownRef.current);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      timerRef.current = setTimeout(() => {
        stopRecording();
      }, duration);
      
    } catch (err) {
      const error = err as Error;
      setError(getMicrophoneErrorMessage(error.name));
      setIsRecording(false);
    }
  }, [duration]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    
    setIsRecording(false);
  }, [isRecording]);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    isRecording,
    audioBlob,
    audioUrl,
    error,
    hasPermission,
    timeLeft,
    startRecording,
    stopRecording,
    requestPermission,
  };
}

// Emergency Service
class EmergencyService {
  private static instance: EmergencyService;

  static getInstance(): EmergencyService {
    if (!EmergencyService.instance) {
      EmergencyService.instance = new EmergencyService();
    }
    return EmergencyService.instance;
  }

  async sendEmergencyAlert(data: {
    location: LocationData;
    audioBlob: Blob;
    contact: EmergencyContact;
  }): Promise<{ success: boolean; message: string }> {
    try {
      const audioBase64 = await this.blobToBase64(data.audioBlob);
      
      const alertData = {
        location: data.location,
        audioData: audioBase64,
        emergencyContact: data.contact,
        status: 'pending',
      };

      const response = await fetch('/api/emergency-alert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(alertData),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();

      const alertPromises = [];
      let sentCount = 0;
      let alertSummary = '';

      if (data.contact.whatsapp) {
        alertPromises.push(
          this.sendWhatsAppAlert(data).then(() => {
            sentCount++;
            alertSummary += `WhatsApp (${data.contact.whatsapp}), `;
          }).catch(err => console.warn('WhatsApp alert failed:', err))
        );
      }

      if (data.contact.email) {
        alertPromises.push(
          this.sendEmailAlert(data).then(() => {
            sentCount++;
            alertSummary += `Email (${data.contact.email}), `;
          }).catch(err => console.warn('Email alert failed:', err))
        );
      }

      if (data.contact.sms) {
        alertPromises.push(
          this.sendSMSAlert(data).then(() => {
            sentCount++;
            alertSummary += `SMS (${data.contact.sms}), `;
          }).catch(err => console.warn('SMS alert failed:', err))
        );
      }

      await Promise.allSettled(alertPromises);

      return {
        success: true,
        message: `Emergency alert sent to ${sentCount} guardian(s): ${alertSummary.slice(0, -2)}`,
      };
    } catch (error) {
      console.error('Emergency alert failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send emergency alert',
      };
    }
  }

  private async sendWhatsAppAlert(data: any): Promise<void> {
    const message = this.generateEmergencyMessage(data.location);
    const whatsappNumber = data.contact.whatsapp?.replace(/[^\d]/g, '');
    
    if (!whatsappNumber) {
      throw new Error('Invalid WhatsApp number');
    }

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  }

  private async sendEmailAlert(data: any): Promise<void> {
    const subject = '🚨 EMERGENCY ALERT - Immediate Assistance Needed';
    const body = this.generateEmergencyMessage(data.location);
    
    const mailtoUrl = `mailto:${data.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  }

  private async sendSMSAlert(data: any): Promise<void> {
    const message = this.generateEmergencyMessage(data.location);
    const smsNumber = data.contact.sms?.replace(/[^\d]/g, '');
    
    if (!smsNumber) {
      throw new Error('Invalid SMS number');
    }

    const response = await fetch('/api/send-sms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: data.contact.sms,
        message: message,
      }),
    });

    if (!response.ok) {
      throw new Error(`SMS sending failed: ${response.status}`);
    }
  }

  private generateEmergencyMessage(location: LocationData): string {
    const timestamp = new Date(location.timestamp).toLocaleString();
    const googleMapsUrl = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
    
    return `🚨 URGENT EMERGENCY ALERT 🚨

YOUR GUARDIAN NEEDS IMMEDIATE HELP!

⚠️ EMERGENCY SITUATION DETECTED
An emergency SOS was triggered with location tracking and audio recording.

📍 EXACT LOCATION:
Latitude: ${location.latitude}
Longitude: ${location.longitude}
Accuracy: ${Math.round(location.accuracy)} meters
Time: ${timestamp}

🗺️ CLICK FOR DIRECTIONS: ${googleMapsUrl}

📢 STATUS: Emergency alarm is sounding
🎤 Audio recording captured
📱 Multiple guardian alerts sent

⚡ IMMEDIATE ACTION REQUIRED:
1. Check on your guardian's safety
2. Call local emergency services if needed
3. Go to the location if possible

This is an automated SOS alert from our emergency system.`;
  }

  private async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

// Utility functions
function getLocationErrorMessage(code: number): string {
  switch (code) {
    case 1:
      return 'Location access denied by user';
    case 2:
      return 'Location information unavailable';
    case 3:
      return 'Location request timed out';
    default:
      return 'An unknown error occurred while retrieving location';
  }
}

function getMicrophoneErrorMessage(errorName: string): string {
  switch (errorName) {
    case 'NotAllowedError':
      return 'Microphone access denied by user';
    case 'NotFoundError':
      return 'No microphone found on this device';
    case 'NotSupportedError':
      return 'Microphone not supported by this browser';
    case 'NotReadableError':
      return 'Microphone is already in use by another application';
    case 'OverconstrainedError':
      return 'Microphone constraints cannot be satisfied';
    default:
      return 'An unknown error occurred while accessing microphone';
  }
}

// Basic UI Components
const Button = ({ 
  children, 
  onClick, 
  disabled, 
  className, 
  variant = 'default',
  size = 'default'
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  variant?: 'default' | 'outline' | 'danger';
  size?: 'default' | 'sm';
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 rounded font-medium transition-colors ${
      disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
    } ${
      variant === 'outline' ? 'border border-gray-300 bg-white hover:bg-gray-50' :
      variant === 'danger' ? 'bg-red-600 text-white hover:bg-red-700' :
      'bg-blue-600 text-white hover:bg-blue-700'
    } ${
      size === 'sm' ? 'px-2 py-1 text-sm' : ''
    } ${className || ''}`}
  >
    {children}
  </button>
);

const Input = ({ 
  id, 
  type, 
  placeholder, 
  value, 
  onChange, 
  className 
}: {
  id?: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}) => (
  <input
    id={id}
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${className || ''}`}
  />
);

const Label = ({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) => (
  <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
    {children}
  </label>
);

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-lg border border-gray-200 shadow-sm ${className || ''}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 border-b border-gray-200 ${className || ''}`}>
    {children}
  </div>
);

const CardTitle = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <h3 className={`text-lg font-semibold text-gray-900 ${className || ''}`}>
    {children}
  </h3>
);

const CardContent = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 ${className || ''}`}>
    {children}
  </div>
);

const Alert = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-4 rounded-md border ${className || 'bg-blue-50 border-blue-200'}`}>
    {children}
  </div>
);

const AlertDescription = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`text-sm ${className || 'text-blue-800'}`}>
    {children}
  </div>
);

// Toast utility
function useToast() {
  return {
    toast: ({ title, description, variant }: { title: string; description?: string; variant?: string }) => {
      const toastEl = document.createElement('div');
      toastEl.className = `fixed top-4 right-4 p-4 rounded-md shadow-lg z-50 ${
        variant === 'destructive' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
      }`;
      toastEl.innerHTML = `
        <div class="font-medium">${title}</div>
        ${description ? `<div class="text-sm opacity-90">${description}</div>` : ''}
      `;
      document.body.appendChild(toastEl);
      setTimeout(() => document.body.removeChild(toastEl), 5000);
    }
  };
}

// Main SOS Component
export default function SOS({ onClose }: SOSProps) {
  const [sosState, setSosState] = useState<SOSState>('idle');
  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>({
    whatsapp: '',
    email: '',
    sms: '',
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastLocationUpdate, setLastLocationUpdate] = useState('');
  const [networkStatus] = useState('Online');
  const [batteryLevel, setBatteryLevel] = useState('Unknown');
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
  
  const alarmIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const { 
    location, 
    isLoading: locationLoading, 
    error: locationError, 
    getCurrentLocation,
    hasPermission: hasLocationPermission,
    requestPermission: requestLocationPermission
  } = useGeolocation();

  const {
    isRecording,
    audioBlob,
    error: audioError,
    hasPermission: hasMicPermission,
    timeLeft,
    startRecording,
    stopRecording,
    requestPermission: requestMicPermission
  } = useAudioRecorder(5000);

  const { toast } = useToast();
  const emergencyService = EmergencyService.getInstance();

  // Check battery level
  useEffect(() => {
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryLevel(`${Math.round(battery.level * 100)}%`);
        
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(`${Math.round(battery.level * 100)}%`);
        });
      }).catch(() => {
        setBatteryLevel('Unknown');
      });
    }
  }, []);

  // Update last location timestamp
  useEffect(() => {
    if (location) {
      const now = new Date();
      const locationTime = new Date(location.timestamp);
      const diff = Math.floor((now.getTime() - locationTime.getTime()) / 1000 / 60);
      
      if (diff < 1) {
        setLastLocationUpdate('Just now');
      } else if (diff === 1) {
        setLastLocationUpdate('1 minute ago');
      } else {
        setLastLocationUpdate(`${diff} minutes ago`);
      }
    }
  }, [location]);

  // Check permissions on mount
  useEffect(() => {
    if (!hasLocationPermission || !hasMicPermission) {
      setShowPermissionModal(true);
    }
  }, [hasLocationPermission, hasMicPermission]);

  // Alarm control functions
  const startAlarm = () => {
    if (isAlarmPlaying) return;
    
    try {
      setIsAlarmPlaying(true);
      
      const playAlarmPattern = () => {
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(1500, audioContext.currentTime + 0.3);
          oscillator.frequency.exponentialRampToValueAtTime(1000, audioContext.currentTime + 0.6);
          
          gainNode.gain.setValueAtTime(0, audioContext.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.5, audioContext.currentTime + 0.05);
          gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.6);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.6);
          
          if ('vibrate' in navigator) {
            navigator.vibrate([300, 100, 300]);
          }
        } catch (error) {
          console.warn('Audio context error:', error);
        }
      };
      
      playAlarmPattern();
      alarmIntervalRef.current = setInterval(playAlarmPattern, 1000);
      
    } catch (error) {
      console.warn('Could not start alarm:', error);
    }
  };

  const stopAlarm = () => {
    setIsAlarmPlaying(false);
    
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
    
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(0);
      }
    } catch (error) {
      console.warn('Could not stop vibration:', error);
    }
  };

  const handleSOSClick = async () => {
    if (!emergencyContact.whatsapp && !emergencyContact.email && !emergencyContact.sms) {
      toast({
        title: "Emergency Contact Required",
        description: "Please configure at least one emergency contact before sending an alert.",
        variant: "destructive",
      });
      return;
    }

    if (!hasLocationPermission || !hasMicPermission) {
      setShowPermissionModal(true);
      return;
    }

    try {
      startAlarm();
      
      setSosState('getting-location');
      const locationData = await getCurrentLocation();
      
      setSosState('recording');
      await startRecording();
      
      await new Promise(resolve => {
        const checkRecording = () => {
          if (!isRecording && audioBlob) {
            resolve(audioBlob);
          } else {
            setTimeout(checkRecording, 100);
          }
        };
        checkRecording();
      });

      setSosState('sending');
      const result = await emergencyService.sendEmergencyAlert({
        location: locationData,
        audioBlob: audioBlob!,
        contact: emergencyContact,
      });

      if (result.success) {
        stopAlarm();
        setSosState('success');
        setShowSuccessModal(true);
        toast({
          title: "Emergency Alert Sent",
          description: "Your emergency alert has been sent to all guardians and alarm is sounding.",
        });
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      setSosState('error');
      const message = error instanceof Error ? error.message : 'Failed to send emergency alert';
      setErrorMessage(message);
      setShowErrorModal(true);
      toast({
        title: "Alert Failed",
        description: message + " (Alarm continues playing)",
        variant: "destructive",
      });
    }
  };

  const handleRetry = () => {
    setShowErrorModal(false);
    setSosState('idle');
    handleSOSClick();
  };

  const handleRequestPermissions = async () => {
    const locationPermission = await requestLocationPermission();
    const micPermission = await requestMicPermission();
    
    if (locationPermission && micPermission) {
      setShowPermissionModal(false);
      toast({
        title: "Permissions Granted",
        description: "Location and microphone access have been granted.",
      });
    } else {
      toast({
        title: "Permissions Required",
        description: "Both location and microphone access are required for emergency alerts.",
        variant: "destructive",
      });
    }
  };

  const getSOSButtonContent = () => {
    switch (sosState) {
      case 'getting-location':
        return (
          <>
            <Loader2 className="h-8 w-8 mb-2 animate-spin" />
            <span className="text-lg font-medium">Getting location...</span>
          </>
        );
      case 'recording':
        return (
          <>
            <Mic className="h-8 w-8 mb-2 animate-pulse" />
            <span className="text-lg font-bold">Recording...</span>
            <span className="text-sm">{timeLeft} seconds left</span>
          </>
        );
      case 'sending':
        return (
          <>
            <Loader2 className="h-8 w-8 mb-2 animate-spin" />
            <span className="text-lg font-medium">Sending alert...</span>
          </>
        );
      default:
        return (
          <>
            <AlertTriangle className="h-10 w-10 mb-2" />
            <span className="text-xl font-bold">SOS</span>
            <span className="text-sm opacity-90">Emergency Alert</span>
          </>
        );
    }
  };

  const getSOSButtonClass = () => {
    const baseClass = "w-48 h-48 rounded-full shadow-lg transform transition-all duration-150 flex flex-col items-center justify-center text-white focus:outline-none focus:ring-4 focus:ring-red-300";
    
    switch (sosState) {
      case 'recording':
        return `${baseClass} bg-red-500 animate-pulse cursor-not-allowed`;
      case 'getting-location':
      case 'sending':
        return `${baseClass} bg-red-600 cursor-not-allowed`;
      default:
        return `${baseClass} bg-red-600 hover:bg-red-700 active:bg-red-800 hover:scale-105 active:scale-95`;
    }
  };

  const isSOSDisabled = sosState !== 'idle';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-4 px-4">
      <div className="max-w-md mx-auto">
        {/* Header with Close Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-center flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Emergency SOS</h1>
            <p className="text-sm text-gray-600">Quick emergency alert system</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Permission Status Cards */}
        <div className="space-y-3 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${hasLocationPermission ? 'bg-green-100' : 'bg-red-100'}`}>
                    <MapPin className={`h-4 w-4 ${hasLocationPermission ? 'text-green-600' : 'text-red-600'}`} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Location Access</h3>
                    <p className="text-sm text-gray-500">
                      {hasLocationPermission ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </div>
                <div className={hasLocationPermission ? 'text-green-500' : 'text-red-500'}>
                  {hasLocationPermission ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${hasMicPermission ? 'bg-green-100' : 'bg-red-100'}`}>
                    <Mic className={`h-4 w-4 ${hasMicPermission ? 'text-green-600' : 'text-red-600'}`} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Microphone Access</h3>
                    <p className="text-sm text-gray-500">
                      {hasMicPermission ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </div>
                <div className={hasMicPermission ? 'text-green-500' : 'text-red-500'}>
                  {hasMicPermission ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alarm Status */}
        {isAlarmPlaying && (
          <Card className="mb-4 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-full bg-red-100 animate-pulse">
                    <Volume2 className="h-4 w-4 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-red-900">Emergency Alarm Active</h3>
                    <p className="text-sm text-red-700">Loud siren is playing to deter threats</p>
                  </div>
                </div>
                <Button
                  onClick={stopAlarm}
                  variant="outline"
                  size="sm"
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  Stop Alarm
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Emergency Contact Configuration */}
        <Card className="mb-8">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Shield className="h-4 w-4 text-gray-500 mr-2" />
              Emergency Guardians
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="whatsapp">WhatsApp Number</Label>
              <Input
                id="whatsapp"
                type="tel"
                placeholder="+1234567890"
                value={emergencyContact.whatsapp}
                onChange={(e) => setEmergencyContact(prev => ({ ...prev, whatsapp: e.target.value }))}
                className="text-sm"
              />
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="emergency@example.com"
                value={emergencyContact.email}
                onChange={(e) => setEmergencyContact(prev => ({ ...prev, email: e.target.value }))}
                className="text-sm"
              />
            </div>
            <div>
              <Label htmlFor="sms">SMS Phone Number</Label>
              <Input
                id="sms"
                type="tel"
                placeholder="+1234567890"
                value={emergencyContact.sms}
                onChange={(e) => setEmergencyContact(prev => ({ ...prev, sms: e.target.value }))}
                className="text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Main SOS Button */}
        <div className="flex flex-col items-center mb-8">
          <Button
            onClick={handleSOSClick}
            disabled={isSOSDisabled}
            className={getSOSButtonClass()}
          >
            {getSOSButtonContent()}
          </Button>

          <p className="text-center text-sm text-gray-600 mt-4 max-w-xs">
            Press to activate emergency alert with location and audio recording
          </p>
        </div>

        {/* Current Status Display */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <CheckCircle className="h-4 w-4 text-blue-500 mr-2" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center py-1">
              <span className="text-sm text-gray-600">Last Location Update</span>
              <span className="text-sm font-medium text-gray-900">
                {lastLocationUpdate || 'Never'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-sm text-gray-600">Network Status</span>
              <span className="text-sm font-medium text-green-600 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                {networkStatus}
              </span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-sm text-gray-600">Battery Level</span>
              <span className="text-sm font-medium text-gray-900">{batteryLevel}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Permission Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Permissions Required</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                This emergency app needs access to your location and microphone to function properly.
              </p>
              <Button onClick={handleRequestPermissions} className="w-full">
                Grant Permissions
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardContent className="p-6 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">SOS Alert Sent!</h3>
              <p className="text-sm text-gray-500 mb-4">
                Your emergency alert has been successfully sent with your location and audio recording.
              </p>
              
              <Alert className="bg-green-50 border-green-200 mb-4">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Alert sent to: {emergencyContact.whatsapp && `WhatsApp: ${emergencyContact.whatsapp}`}
                  {(emergencyContact.whatsapp && (emergencyContact.email || emergencyContact.sms)) && ', '}
                  {emergencyContact.email && `Email: ${emergencyContact.email}`}
                  {(emergencyContact.email && emergencyContact.sms) && ', '}
                  {emergencyContact.sms && `SMS: ${emergencyContact.sms}`}
                </AlertDescription>
              </Alert>
              
              <Button
                onClick={() => {
                  setShowSuccessModal(false);
                  setSosState('idle');
                }}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Close
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardContent className="p-6 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Alert Failed</h3>
              <p className="text-sm text-gray-500 mb-4">
                Unable to send emergency alert. Please check your connection and try again.
              </p>
              
              <Alert className="bg-red-50 border-red-200 mb-4">
                <XCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  Error: {errorMessage}
                </AlertDescription>
              </Alert>
              
              <div className="flex space-x-3">
                <Button
                  onClick={handleRetry}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                >
                  Retry
                </Button>
                <Button
                  onClick={() => {
                    setShowErrorModal(false);
                    setSosState('idle');
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
} 