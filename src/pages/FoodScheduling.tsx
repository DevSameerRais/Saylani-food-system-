import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { getBeneficiaries, updateBeneficiary, getDistributionCenters, generateTokenNumber } from '@/lib/firebaseService';
import { Beneficiary, DistributionCenter } from '@/types';
import { Calendar, Clock, MapPin, Ticket, Loader2 } from 'lucide-react';

const FoodScheduling = () => {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [centers, setCenters] = useState<DistributionCenter[]>([]);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    pickupDate: '',
    pickupTime: '',
    distributionCenter: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [allBeneficiaries, distributionCenters] = await Promise.all([
        getBeneficiaries(),
        getDistributionCenters(),
      ]);
      setBeneficiaries(allBeneficiaries.filter(b => b.status === 'approved' || b.status === 'active'));
      setCenters(distributionCenters);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleScheduleOpen = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setScheduleForm({
      pickupDate: beneficiary.pickupDate || '',
      pickupTime: beneficiary.pickupTime || '',
      distributionCenter: beneficiary.distributionCenter || '',
    });
    setIsScheduleOpen(true);
  };

  const handleScheduleSave = async () => {
    if (!selectedBeneficiary) return;

    if (!scheduleForm.pickupDate || !scheduleForm.pickupTime || !scheduleForm.distributionCenter) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all schedule details.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const tokenNumber = selectedBeneficiary.tokenNumber || generateTokenNumber();

      await updateBeneficiary(selectedBeneficiary.id, {
        pickupDate: scheduleForm.pickupDate,
        pickupTime: scheduleForm.pickupTime,
        distributionCenter: scheduleForm.distributionCenter,
        tokenNumber: tokenNumber,
        status: 'active',
      });

      await loadData();
      setIsScheduleOpen(false);

      toast({
        title: 'Schedule Set',
        description: `Token ${tokenNumber} assigned. Pickup on ${scheduleForm.pickupDate} at ${scheduleForm.pickupTime}`,
      });
    } catch (error) {
      console.error('Error saving schedule:', error);
      toast({
        title: 'Error',
        description: 'Failed to save schedule',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const statusColors = {
    pending: 'bg-warning/10 text-warning border-warning/30',
    approved: 'bg-success/10 text-success border-success/30',
    rejected: 'bg-destructive/10 text-destructive border-destructive/30',
    active: 'bg-primary/10 text-primary border-primary/30',
    inactive: 'bg-muted text-muted-foreground border-muted',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
      <div className="space-y-4 sm:space-y-6 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Food Scheduling</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Schedule pickup dates and assign tokens</p>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
              Approved Beneficiaries ({beneficiaries.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
            {beneficiaries.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No approved beneficiaries to schedule
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {beneficiaries.map((beneficiary) => (
                  <div
                    key={beneficiary.id}
                    className="p-3 sm:p-4 border border-border rounded-lg hover:border-primary/50 transition-colors"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="font-semibold text-sm sm:text-base text-foreground">{beneficiary.name}</h3>
                          <Badge className={`${statusColors[beneficiary.status]} text-xs`}>
                            {beneficiary.status}
                          </Badge>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground font-mono">{beneficiary.cnic}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">Family: {beneficiary.familyMembers} members</p>
                      </div>

                      {beneficiary.tokenNumber ? (
                        <div className="p-3 sm:p-4 bg-primary/5 rounded-lg">
                          <div className="flex items-center gap-2 text-primary mb-2">
                            <Ticket className="w-4 h-4" />
                            <span className="font-bold text-sm sm:text-base">{beneficiary.tokenNumber}</span>
                          </div>
                          <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {beneficiary.pickupDate}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {beneficiary.pickupTime}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span className="truncate">{beneficiary.distributionCenter}</span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-3 w-full h-9"
                            onClick={() => handleScheduleOpen(beneficiary)}
                          >
                            Reschedule
                          </Button>
                        </div>
                      ) : (
                        <Button
                          onClick={() => handleScheduleOpen(beneficiary)}
                          className="gradient-primary w-full sm:w-auto h-10"
                        >
                          <Calendar className="w-4 h-4 mr-2" />
                          Schedule Pickup
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Schedule Dialog */}
        <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
          <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg">Schedule Pickup</DialogTitle>
            </DialogHeader>
            {selectedBeneficiary && (
              <div className="space-y-4">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="font-medium text-sm sm:text-base">{selectedBeneficiary.name}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground font-mono">{selectedBeneficiary.cnic}</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Pickup Date</Label>
                  <Input
                    type="date"
                    value={scheduleForm.pickupDate}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, pickupDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Pickup Time</Label>
                  <Select
                    value={scheduleForm.pickupTime}
                    onValueChange={(value) => setScheduleForm(prev => ({ ...prev, pickupTime: value }))}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</SelectItem>
                      <SelectItem value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</SelectItem>
                      <SelectItem value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</SelectItem>
                      <SelectItem value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Distribution Center</Label>
                  <Select
                    value={scheduleForm.distributionCenter}
                    onValueChange={(value) => setScheduleForm(prev => ({ ...prev, distributionCenter: value }))}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select center" />
                    </SelectTrigger>
                    <SelectContent>
                      {centers.map((center) => (
                        <SelectItem key={center.id} value={center.name}>
                          {center.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedBeneficiary.tokenNumber && (
                  <div className="p-3 bg-primary/5 rounded-lg text-center">
                    <p className="text-xs sm:text-sm text-muted-foreground">Current Token</p>
                    <p className="font-bold text-primary text-base sm:text-lg">{selectedBeneficiary.tokenNumber}</p>
                  </div>
                )}
              </div>
            )}
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsScheduleOpen(false)} className="w-full sm:w-auto">Cancel</Button>
              <Button onClick={handleScheduleSave} className="gradient-primary w-full sm:w-auto" disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                {selectedBeneficiary?.tokenNumber ? 'Update Schedule' : 'Generate Token & Schedule'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
  );
};

export default FoodScheduling;
