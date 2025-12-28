import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { addBeneficiary, getBeneficiaryByCnic } from '@/lib/firebaseService';
import { IncomeLevel } from '@/types';
import { UserPlus, CheckCircle } from 'lucide-react';

const BeneficiaryRegistration = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    cnic: '',
    name: '',
    phone: '',
    address: '',
    familyMembers: '',
    incomeLevel: '' as IncomeLevel | '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate CNIC format
    if (!/^\d{5}-\d{7}-\d$/.test(formData.cnic)) {
      toast({
        title: 'Invalid CNIC',
        description: 'Please enter CNIC in format: 42101-1234567-8',
        variant: 'destructive',
      });
      setIsSubmitting(false);
      return;
    }

    try {
      // Check if CNIC already exists
      const existingBeneficiary = await getBeneficiaryByCnic(formData.cnic);
      if (existingBeneficiary) {
        toast({
          title: 'Already Registered',
          description: 'A beneficiary with this CNIC is already registered.',
          variant: 'destructive',
        });
        setIsSubmitting(false);
        return;
      }

      // Add beneficiary
      await addBeneficiary({
        cnic: formData.cnic,
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        familyMembers: parseInt(formData.familyMembers),
        incomeLevel: formData.incomeLevel as IncomeLevel,
      });

      setIsSuccess(true);
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: 'Registration Failed',
        description: 'An error occurred. Please try again.',
        variant: 'destructive',
      });
    }
    
    setIsSubmitting(false);
  };

  const handleReset = () => {
    setFormData({
      cnic: '',
      name: '',
      phone: '',
      address: '',
      familyMembers: '',
      incomeLevel: '',
    });
    setIsSuccess(false);
  };

  if (isSuccess) {
    return (
        <div className="flex items-center justify-center p-4">
          <Card className="w-full max-w-md border-none shadow-xl animate-fade-in">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-success" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Registration Successful!</h2>
              <p className="text-muted-foreground mb-6">
                Your application has been submitted. Please wait for admin approval.
                You will receive a token number and pickup schedule once approved.
              </p>
              <Button onClick={handleReset} className="gradient-primary">
                Register Another
              </Button>
            </CardContent>
          </Card>
        </div>
    );
  }

  return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2">
            <UserPlus className="w-6 h-6 sm:w-8 sm:h-8" />
            Register Beneficiary
          </h1>
          <p className="text-muted-foreground mt-1">Fill in the details to register for food distribution</p>
        </div>

        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle>Registration Form</CardTitle>
            <CardDescription>
              All fields marked with * are required
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label htmlFor="cnic">CNIC Number *</Label>
                  <Input
                    id="cnic"
                    placeholder="42101-1234567-8"
                    value={formData.cnic}
                    onChange={(e) => handleChange('cnic', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    placeholder="0300-1234567"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="familyMembers">Number of Family Members *</Label>
                  <Input
                    id="familyMembers"
                    type="number"
                    min="1"
                    placeholder="e.g., 5"
                    value={formData.familyMembers}
                    onChange={(e) => handleChange('familyMembers', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="incomeLevel">Income Level *</Label>
                <Select
                  value={formData.incomeLevel}
                  onValueChange={(value) => handleChange('incomeLevel', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select income level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="very_low">Very Low (Below 15,000/month)</SelectItem>
                    <SelectItem value="low">Low (15,000 - 30,000/month)</SelectItem>
                    <SelectItem value="middle">Middle (30,000 - 50,000/month)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Complete Address *</Label>
                <Textarea
                  id="address"
                  placeholder="House #, Street, Area, City"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  rows={3}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full h-12 gradient-primary text-lg"
                disabled={isSubmitting || !formData.incomeLevel}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Registration'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
  );
};

export default BeneficiaryRegistration;
