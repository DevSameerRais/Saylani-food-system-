import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getBeneficiaries, getDistributionCenters, getTodayDistributionsCount, getBeneficiaryByCnic } from '@/lib/firebaseService';
import { Beneficiary, DistributionCenter } from '@/types';
import { Users, Package, MapPin, Search, TrendingUp, Loader2 } from 'lucide-react';

const Dashboard = () => {
  const [searchCnic, setSearchCnic] = useState('');
  const [searchResult, setSearchResult] = useState<Beneficiary | null>(null);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [centers, setCenters] = useState<DistributionCenter[]>([]);
  const [stats, setStats] = useState({
    totalBeneficiaries: 0,
    todayDistributions: 0,
    totalCenters: 0,
    pendingApprovals: 0,
  });

  const loadData = useCallback(async () => {
    try {
      const [beneficiaries, distributionCenters, todayCount] = await Promise.all([
        getBeneficiaries(),
        getDistributionCenters(),
        getTodayDistributionsCount(),
      ]);

      setCenters(distributionCenters);
      setStats({
        totalBeneficiaries: beneficiaries.length,
        todayDistributions: todayCount,
        totalCenters: distributionCenters.length,
        pendingApprovals: beneficiaries.filter(b => b.status === 'pending').length,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = async () => {
    if (!searchCnic.trim()) {
      setSearchError('Please enter a CNIC');
      setSearchResult(null);
      return;
    }

    setIsSearching(true);
    try {
      const beneficiary = await getBeneficiaryByCnic(searchCnic.trim());
      if (beneficiary) {
        setSearchResult(beneficiary);
        setSearchError('');
      } else {
        setSearchResult(null);
        setSearchError('No beneficiary found with this CNIC');
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('An error occurred while searching');
    } finally {
      setIsSearching(false);
    }
  };

  const statusColors = {
    pending: 'bg-warning text-warning-foreground border-warning',
    approved: 'bg-success text-success-foreground border-success',
    rejected: 'bg-destructive text-destructive-foreground border-destructive',
    active: 'bg-primary text-primary-foreground border-primary',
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
      <div className="space-y-4 sm:space-y-6 py-4 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Overview of food distribution operations</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-4 sm:p-6 flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <p className="text-sm text-muted-foreground">Total Beneficiaries</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1">{stats.totalBeneficiaries}</p>
              </div>
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary/10 text-primary flex-shrink-0">
                <Users className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-4 sm:p-6 flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <p className="text-sm text-muted-foreground">Distributed Today</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1">{stats.todayDistributions}</p>
              </div>
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-success/10 text-success flex-shrink-0">
                <Package className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-4 sm:p-6 flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <p className="text-sm text-muted-foreground">Distribution Centers</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1">{stats.totalCenters}</p>
              </div>
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-accent/10 text-accent flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-4 sm:p-6 flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <p className="text-sm text-muted-foreground">Pending Approvals</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1">{stats.pendingApprovals}</p>
              </div>
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-warning/10 text-warning flex-shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search by CNIC */}
        <Card className="shadow-lg">
          <CardHeader className="p-4 sm:p-6 pb-4">
            <CardTitle className="flex items-center gap-3 text-lg">
              <Search className="w-5 h-5 text-primary" />
              Search Beneficiary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                placeholder="Enter CNIC (e.g., 42101-1234567-8)"
                value={searchCnic}
                onChange={(e) => setSearchCnic(e.target.value)}
                className="flex-1 h-11 text-base"
              />
              <Button onClick={handleSearch} className="w-full sm:w-auto px-6 py-2 h-11 text-base" disabled={isSearching}>
                {isSearching ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Search className="w-5 h-5 mr-2" />
                )}
                Search
              </Button>
            </div>

            {searchError && (
              <p className="text-destructive text-sm mt-3 font-medium">{searchError}</p>
            )}

            {searchResult && (
              <div className="mt-6 p-4 sm:p-5 border border-border rounded-lg bg-muted/20">
                <p className="text-sm font-semibold mb-3 text-foreground">Beneficiary Details:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Name</p>
                    <p className="font-medium text-sm text-foreground mt-0.5">{searchResult.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">CNIC</p>
                    <p className="font-mono text-sm text-foreground mt-0.5">{searchResult.cnic}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="font-medium text-sm text-foreground mt-0.5">{searchResult.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge className={statusColors[searchResult.status] + " mt-0.5 text-xs px-2 py-0.5 font-medium border"}>
                      {searchResult.status}
                    </Badge>
                  </div>
                  {searchResult.tokenNumber && (
                    <div>
                      <p className="text-xs text-muted-foreground">Token Number</p>
                      <p className="font-medium text-sm text-primary mt-0.5">{searchResult.tokenNumber}</p>
                    </div>
                  )}
                  {searchResult.pickupDate && (
                    <div>
                      <p className="text-xs text-muted-foreground">Pickup Date & Time</p>
                      <p className="font-medium text-sm text-foreground mt-0.5">{searchResult.pickupDate} at {searchResult.pickupTime}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Distribution Centers */}
        <Card className="shadow-lg">
          <CardHeader className="p-4 sm:p-6 pb-4">
            <CardTitle className="flex items-center gap-3 text-lg">
              <MapPin className="w-5 h-5 text-accent" />
              Distribution Centers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {centers.map((center) => (
                <div
                  key={center.id}
                  className="p-4 border border-border rounded-lg bg-card hover:shadow-md transition-shadow duration-200"
                >
                  <h3 className="font-semibold text-base text-foreground">{center.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{center.address}</p>
                  <p className="text-sm text-primary mt-2">Capacity: {center.capacity}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
  );
};

export default Dashboard;
