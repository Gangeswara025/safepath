'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    emergencyContact1: '',
    emergencyContact2: ''
  });
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if already logged in
  useEffect(() => {
    const contact1 = localStorage.getItem('emergencyContact1');
    const contact2 = localStorage.getItem('emergencyContact2');
    
    if (contact1 && contact2) {
      alert('You\'re already logged in!');
      router.push('/');
    }
  }, [router]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.emergencyContact1.trim()) {
      newErrors.emergencyContact1 = 'Emergency Contact 1 is required';
    } else if (!/^\d{10,}$/.test(formData.emergencyContact1.replace(/\D/g, ''))) {
      newErrors.emergencyContact1 = 'Please enter a valid phone number';
    }

    if (!formData.emergencyContact2.trim()) {
      newErrors.emergencyContact2 = 'Emergency Contact 2 is required';
    } else if (!/^\d{10,}$/.test(formData.emergencyContact2.replace(/\D/g, ''))) {
      newErrors.emergencyContact2 = 'Please enter a valid phone number';
    }

    // Check if both contacts are the same
    if (formData.emergencyContact1.trim() && formData.emergencyContact2.trim() && 
        formData.emergencyContact1.replace(/\D/g, '') === formData.emergencyContact2.replace(/\D/g, '')) {
      newErrors.emergencyContact2 = 'Emergency contacts cannot be the same';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Save to localStorage
      localStorage.setItem('emergencyContact1', formData.emergencyContact1.trim());
      localStorage.setItem('emergencyContact2', formData.emergencyContact2.trim());
      
      if (formData.name.trim()) {
        localStorage.setItem('userName', formData.name.trim());
      }

      // Show success message
      alert('Emergency contacts saved successfully!');
      
      // Redirect to home page
      router.push('/');
    } catch (error) {
      alert('Error saving contacts. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="text-center">
          {/* Header */}
          <div className="mb-6">
            <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-shield-user-line text-white text-2xl"></i>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Emergency Setup</h1>
            <p className="text-gray-600">Set up your emergency contacts for quick access</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Input (Optional) */}
            <Input
              type="text"
              label="Your Name (Optional)"
              placeholder="Enter your name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              error={!!errors.name}
            />

            {/* Emergency Contact 1 */}
            <Input
              type="tel"
              label="Emergency Contact 1"
              placeholder="Enter phone number"
              value={formData.emergencyContact1}
              onChange={(e) => handleInputChange('emergencyContact1', e.target.value)}
              required
              error={!!errors.emergencyContact1}
            />
            {errors.emergencyContact1 && (
              <p className="text-red-500 text-sm text-left">{errors.emergencyContact1}</p>
            )}

            {/* Emergency Contact 2 */}
            <Input
              type="tel"
              label="Emergency Contact 2"
              placeholder="Enter phone number"
              value={formData.emergencyContact2}
              onChange={(e) => handleInputChange('emergencyContact2', e.target.value)}
              required
              error={!!errors.emergencyContact2}
            />
            {errors.emergencyContact2 && (
              <p className="text-red-500 text-sm text-left">{errors.emergencyContact2}</p>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              className="w-full mt-6"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                  Saving...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <i className="ri-save-line mr-2"></i>
                  Save Emergency Contacts
                </span>
              )}
            </Button>
          </form>

          {/* Info Text */}
          <div className="mt-6 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              <i className="ri-information-line mr-1"></i>
              Your emergency contacts will be used for quick SOS alerts and notifications.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
} 