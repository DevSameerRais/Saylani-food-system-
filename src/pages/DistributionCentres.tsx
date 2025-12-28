import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { MapPin, Phone, Clock, Users, Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DistributionCenter, CentreStatus } from '@/types';
import { 
  getDistributionCenters, 
  addDistributionCenter, 
  updateDistributionCenter, 
  deleteDistributionCenter,
  initializeDistributionCenters 
} from '@/lib/firebaseService';

const emptyForm: Omit<DistributionCenter, 'id'> = {
  name: '',
  address: '',
  phone: '',
  timings: '',
  capacity: '',
  status: 'active',
};

const DistributionCentres = () => {
  const [centres, setCentres] = useState<DistributionCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCentre, setSelectedCentre] = useState<DistributionCenter | null>(null);
  const [formData, setFormData] = useState<Omit<DistributionCenter, 'id'>>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadCentres();
  }, []);

  const loadCentres = async () => {
    try {
      setLoading(true);
      await initializeDistributionCenters();
      const data = await getDistributionCenters();
      setCentres(data);
    } catch (error) {
      console.error('Error loading centres:', error);
      toast({
        title: 'Error',
        description: 'Failed to load distribution centres',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (centre?: DistributionCenter) => {
    if (centre) {
      setSelectedCentre(centre);
      setFormData({
        name: centre.name,
        address: centre.address,
        phone: centre.phone,
        timings: centre.timings,
        capacity: centre.capacity,
        status: centre.status,
      });
    } else {
      setSelectedCentre(null);
      setFormData(emptyForm);
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.address) {
      toast({
        title: 'Validation Error',
        description: 'Name and address are required',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      if (selectedCentre) {
        await updateDistributionCenter(selectedCentre.id, formData);
        toast({ title: 'Success', description: 'Centre updated successfully' });
      } else {
        await addDistributionCenter(formData);
        toast({ title: 'Success', description: 'Centre added successfully' });
      }
      setIsDialogOpen(false);
      loadCentres();
    } catch (error) {
      console.error('Error saving centre:', error);
      toast({
        title: 'Error',
        description: 'Failed to save centre',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCentre) return;
    
    try {
      await deleteDistributionCenter(selectedCentre.id);
      toast({ title: 'Success', description: 'Centre deleted successfully' });
      setIsDeleteDialogOpen(false);
      setSelectedCentre(null);
      loadCentres();
    } catch (error) {
      console.error('Error deleting centre:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete centre',
        variant: 'destructive',
      });
    }
  };

  const openDeleteDialog = (centre: DistributionCenter) => {
    setSelectedCentre(centre);
    setIsDeleteDialogOpen(true);
  };

  const activeCentres = centres.filter(c => c.status === 'active').length;
  const maintenanceCentres = centres.filter(c => c.status === 'maintenance').length;

  return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Distribution Centres
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage all Saylani food distribution centres
            </p>
          </div>
          <Button onClick={() => handleOpenDialog()} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Centre
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-primary">{centres.length}</p>
              <p className="text-sm text-muted-foreground">Total Centres</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[hsl(130,50%,40%)]">{activeCentres}</p>
              <p className="text-sm text-muted-foreground">Active</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[hsl(25,90%,50%)]">{maintenanceCentres}</p>
              <p className="text-sm text-muted-foreground">Maintenance</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-primary">{centres.length * 2500}+</p>
              <p className="text-sm text-muted-foreground">Daily Capacity</p>
            </CardContent>
          </Card>
        </div>

        {/* Centres Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {centres.map((centre) => (
              <Card key={centre.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg leading-tight">{centre.name}</CardTitle>
                    <Badge 
                      variant={centre.status === 'active' ? 'default' : 'secondary'}
                      className={centre.status === 'active' 
                        ? 'bg-[hsl(130,50%,40%)] hover:bg-[hsl(130,50%,35%)]' 
                        : 'bg-[hsl(25,90%,50%)] hover:bg-[hsl(25,90%,45%)]'
                      }
                    >
                      {centre.status === 'active' ? 'Active' : centre.status === 'maintenance' ? 'Maintenance' : 'Inactive'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{centre.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-muted-foreground">{centre.phone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-muted-foreground">{centre.timings || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="font-medium text-foreground">{centre.capacity || 'N/A'}</span>
                  </div>
                  <div className="flex gap-2 pt-2 border-t">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 gap-1"
                      onClick={() => handleOpenDialog(centre)}
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      className="flex-1 gap-1"
                      onClick={() => openDeleteDialog(centre)}
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{selectedCentre ? 'Edit Centre' : 'Add New Centre'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Centre Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Saylani Gulshan Centre"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full address"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+92-XXX-XXXXXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timings">Timings</Label>
                <Input
                  id="timings"
                  value={formData.timings}
                  onChange={(e) => setFormData({ ...formData, timings: e.target.value })}
                  placeholder="e.g., 12:00 PM - 2:00 PM"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  placeholder="e.g., 3,000+ meals/day"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: CentreStatus) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {selectedCentre ? 'Update' : 'Add'} Centre
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Distribution Centre</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{selectedCentre?.name}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
  );
};

export default DistributionCentres;
