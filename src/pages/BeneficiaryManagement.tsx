import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { getBeneficiaries, updateBeneficiary } from '@/lib/firebaseService';
import { Beneficiary, BeneficiaryStatus, IncomeLevel } from '@/types';
import { Users, Search, Edit, CheckCircle, XCircle, Eye, Loader2 } from 'lucide-react';

const BeneficiaryManagement = () => {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [filteredList, setFilteredList] = useState<Beneficiary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    address: '',
    familyMembers: '',
    incomeLevel: '' as IncomeLevel,
  });

  const loadBeneficiaries = useCallback(async () => {
    try {
      const data = await getBeneficiaries();
      setBeneficiaries(data);
    } catch (error) {
      console.error('Error loading beneficiaries:', error);
      toast({
        title: 'Error',
        description: 'Failed to load beneficiaries',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBeneficiaries();
  }, [loadBeneficiaries]);

  useEffect(() => {
    filterBeneficiaries();
  }, [searchQuery, statusFilter, beneficiaries]);

  const filterBeneficiaries = () => {
    let filtered = beneficiaries;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        b => b.cnic.includes(query) || b.name.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === statusFilter);
    }

    setFilteredList(filtered);
  };

  const handleStatusChange = async (id: string, newStatus: BeneficiaryStatus) => {
    try {
      await updateBeneficiary(id, { status: newStatus });
      await loadBeneficiaries();
      toast({
        title: 'Status Updated',
        description: `Beneficiary status changed to ${newStatus}`,
      });
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  const handleEditOpen = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setEditForm({
      name: beneficiary.name,
      phone: beneficiary.phone,
      address: beneficiary.address,
      familyMembers: beneficiary.familyMembers.toString(),
      incomeLevel: beneficiary.incomeLevel,
    });
    setIsEditOpen(true);
  };

  const handleEditSave = async () => {
    if (selectedBeneficiary) {
      try {
        await updateBeneficiary(selectedBeneficiary.id, {
          name: editForm.name,
          phone: editForm.phone,
          address: editForm.address,
          familyMembers: parseInt(editForm.familyMembers),
          incomeLevel: editForm.incomeLevel,
        });
        await loadBeneficiaries();
        setIsEditOpen(false);
        toast({
          title: 'Updated',
          description: 'Beneficiary details have been updated.',
        });
      } catch (error) {
        console.error('Error updating beneficiary:', error);
        toast({
          title: 'Error',
          description: 'Failed to update beneficiary',
          variant: 'destructive',
        });
      }
    }
  };

  const handleViewOpen = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setIsViewOpen(true);
  };

  const statusColors = {
    pending: 'bg-warning/10 text-warning border-warning/30',
    approved: 'bg-success/10 text-success border-success/30',
    rejected: 'bg-destructive/10 text-destructive border-destructive/30',
    active: 'bg-primary/10 text-primary border-primary/30',
    inactive: 'bg-muted text-muted-foreground border-muted',
  };

  const incomeLevelLabels = {
    very_low: 'Very Low',
    low: 'Low',
    middle: 'Middle',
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
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Beneficiary Management</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage and approve beneficiary registrations</p>
        </div>

        {/* Filters */}
        <Card className="border-none shadow-md">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col gap-3">
              <Input
                placeholder="Search by CNIC or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10"
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* List */}
        <Card className="border-none shadow-md">
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
              Beneficiaries ({filteredList.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
            {filteredList.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm sm:text-base">
                No beneficiaries found
              </div>
            ) : (
              <div className="space-y-3">
                {/* Mobile Card View */}
                <div className="block md:hidden space-y-3">
                  {filteredList.map((beneficiary) => (
                    <div key={beneficiary.id} className="p-3 border border-border rounded-lg bg-card">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-sm">{beneficiary.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{beneficiary.cnic}</p>
                        </div>
                        <Badge className={`${statusColors[beneficiary.status]} text-xs`}>
                          {beneficiary.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">{beneficiary.phone}</p>
                      <div className="flex gap-2 flex-wrap">
                        <Button size="sm" variant="outline" onClick={() => handleViewOpen(beneficiary)} className="h-8 text-xs">
                          <Eye className="w-3 h-3 mr-1" /> View
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEditOpen(beneficiary)} className="h-8 text-xs">
                          <Edit className="w-3 h-3 mr-1" /> Edit
                        </Button>
                        {beneficiary.status === 'pending' && (
                          <>
                            <Button size="sm" variant="outline" className="text-success hover:bg-success/10 h-8 text-xs" onClick={() => handleStatusChange(beneficiary.id, 'approved')}>
                              <CheckCircle className="w-3 h-3 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive/10 h-8 text-xs" onClick={() => handleStatusChange(beneficiary.id, 'rejected')}>
                              <XCircle className="w-3 h-3 mr-1" /> Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">CNIC</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Name</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Phone</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredList.map((beneficiary) => (
                        <tr key={beneficiary.id} className="border-b border-border hover:bg-muted/50">
                          <td className="py-3 px-4 text-sm font-mono">{beneficiary.cnic}</td>
                          <td className="py-3 px-4 text-sm font-medium">{beneficiary.name}</td>
                          <td className="py-3 px-4 text-sm">{beneficiary.phone}</td>
                          <td className="py-3 px-4">
                            <Badge className={statusColors[beneficiary.status]}>
                              {beneficiary.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleViewOpen(beneficiary)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleEditOpen(beneficiary)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              {beneficiary.status === 'pending' && (
                                <>
                                  <Button size="sm" variant="outline" className="text-success hover:bg-success/10" onClick={() => handleStatusChange(beneficiary.id, 'approved')}>
                                    <CheckCircle className="w-4 h-4" />
                                  </Button>
                                  <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive/10" onClick={() => handleStatusChange(beneficiary.id, 'rejected')}>
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* View Dialog */}
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
          <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg">Beneficiary Details</DialogTitle>
            </DialogHeader>
            {selectedBeneficiary && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Name</p>
                    <p className="font-medium text-sm sm:text-base">{selectedBeneficiary.name}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">CNIC</p>
                    <p className="font-medium text-sm sm:text-base font-mono">{selectedBeneficiary.cnic}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium text-sm sm:text-base">{selectedBeneficiary.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Family Members</p>
                    <p className="font-medium text-sm sm:text-base">{selectedBeneficiary.familyMembers}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Income Level</p>
                    <p className="font-medium text-sm sm:text-base">{incomeLevelLabels[selectedBeneficiary.incomeLevel]}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Status</p>
                    <Badge className={statusColors[selectedBeneficiary.status]}>
                      {selectedBeneficiary.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Address</p>
                  <p className="font-medium text-sm sm:text-base">{selectedBeneficiary.address}</p>
                </div>
                {selectedBeneficiary.tokenNumber && (
                  <div className="p-3 sm:p-4 bg-primary/5 rounded-lg">
                    <p className="text-xs sm:text-sm text-muted-foreground">Token Number</p>
                    <p className="font-bold text-primary text-base sm:text-lg">{selectedBeneficiary.tokenNumber}</p>
                    {selectedBeneficiary.pickupDate && (
                      <p className="text-xs sm:text-sm mt-1">
                        Pickup: {selectedBeneficiary.pickupDate} at {selectedBeneficiary.pickupTime}
                      </p>
                    )}
                    {selectedBeneficiary.distributionCenter && (
                      <p className="text-xs sm:text-sm">Center: {selectedBeneficiary.distributionCenter}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg">Edit Beneficiary</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm">Name</Label>
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Phone</Label>
                <Input
                  value={editForm.phone}
                  onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Family Members</Label>
                <Input
                  type="number"
                  value={editForm.familyMembers}
                  onChange={(e) => setEditForm(prev => ({ ...prev, familyMembers: e.target.value }))}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Income Level</Label>
                <Select
                  value={editForm.incomeLevel}
                  onValueChange={(value) => setEditForm(prev => ({ ...prev, incomeLevel: value as IncomeLevel }))}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="very_low">Very Low</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="middle">Middle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Address</Label>
                <Textarea
                  value={editForm.address}
                  onChange={(e) => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsEditOpen(false)} className="w-full sm:w-auto">Cancel</Button>
              <Button onClick={handleEditSave} className="gradient-primary w-full sm:w-auto">Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
  );
};

export default BeneficiaryManagement;
