import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { getBeneficiaryByCnic, updateBeneficiary, addDistributionRecord, getDistributionRecords } from '@/lib/firebaseService';
import { Beneficiary, DistributionRecord } from '@/types';
import { Package, Search, CheckCircle, Clock, User, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const DistributionTracking = () => {
  const [searchCnic, setSearchCnic] = useState('');
  const [searchResult, setSearchResult] = useState<Beneficiary | null>(null);
  const [searchError, setSearchError] = useState('');
  const [recentDistributions, setRecentDistributions] = useState<DistributionRecord[]>([]);
  const [isDistributing, setIsDistributing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadRecentDistributions = useCallback(async () => {
    try {
      const records = await getDistributionRecords();
      const today = new Date().toDateString();
      const todayRecords = records
        .filter(r => new Date(r.distributedAt).toDateString() === today)
        .sort((a, b) => new Date(b.distributedAt).getTime() - new Date(a.distributedAt).getTime());
      setRecentDistributions(todayRecords);
    } catch (error) {
      console.error('Error loading distributions:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecentDistributions();
  }, [loadRecentDistributions]);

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
        if (beneficiary.status !== 'active') {
          setSearchError(`Beneficiary status is "${beneficiary.status}". Only active beneficiaries can collect food.`);
          setSearchResult(null);
          return;
        }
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

  const handleDistribute = async () => {
    if (!searchResult) return;

    setIsDistributing(true);

    try {
      await addDistributionRecord({
        beneficiaryId: searchResult.id,
        beneficiaryCnic: searchResult.cnic,
        beneficiaryName: searchResult.name,
        distributionCenter: searchResult.distributionCenter || 'Unknown',
        tokenNumber: searchResult.tokenNumber || 'N/A',
      });

      await updateBeneficiary(searchResult.id, {
        status: 'inactive',
      });

      toast({
        title: 'Distribution Recorded',
        description: `Food package distributed to ${searchResult.name}`,
      });

      setSearchResult(null);
      setSearchCnic('');
      await loadRecentDistributions();
    } catch (error) {
      console.error('Distribution error:', error);
      toast({
        title: 'Error',
        description: 'Failed to record distribution',
        variant: 'destructive',
      });
    } finally {
      setIsDistributing(false);
    }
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
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Distribution Tracking</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Search and mark food distribution</p>
        </div>

        {/* Search Section */}
        <Card className="border-none shadow-md">
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              Search by CNIC
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                placeholder="Enter CNIC (e.g., 42101-1234567-8)"
                value={searchCnic}
                onChange={(e) => setSearchCnic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 h-10 sm:h-11"
              />
              <Button onClick={handleSearch} className="gradient-primary h-10 sm:h-11 w-full sm:w-auto" disabled={isSearching}>
                {isSearching ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Search className="w-4 h-4 mr-2" />
                )}
                Search
              </Button>
            </div>

            {searchError && (
              <p className="text-destructive text-xs sm:text-sm mt-3">{searchError}</p>
            )}

            {searchResult && (
              <div className="mt-4 sm:mt-6 p-4 sm:p-6 bg-secondary rounded-lg border-2 border-primary/20">
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <div className="flex-1 w-full">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-foreground truncate">{searchResult.name}</h3>
                        <p className="text-xs sm:text-sm text-muted-foreground font-mono">{searchResult.cnic}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4">
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Token</p>
                        <p className="font-bold text-primary text-sm sm:text-base">{searchResult.tokenNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Pickup Date</p>
                        <p className="font-medium text-sm sm:text-base">{searchResult.pickupDate}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Time Slot</p>
                        <p className="font-medium text-sm sm:text-base">{searchResult.pickupTime}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Center</p>
                        <p className="font-medium text-sm sm:text-base truncate">{searchResult.distributionCenter}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                      <span>Family: {searchResult.familyMembers}</span>
                      <span>•</span>
                      <Badge className="bg-success/10 text-success border-success/30 text-xs">
                        Ready for Collection
                      </Badge>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleDistribute}
                  disabled={isDistributing}
                  className="w-full mt-4 sm:mt-6 h-12 sm:h-14 text-base sm:text-lg gradient-primary"
                >
                  {isDistributing ? (
                    <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
                  )}
                  {isDistributing ? 'Processing...' : 'Mark as Distributed'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Distributions */}
        <Card className="border-none shadow-md">
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Package className="w-4 h-4 sm:w-5 sm:h-5" />
              Today's Distributions ({recentDistributions.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
            {recentDistributions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No distributions recorded today
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {recentDistributions.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 sm:p-4 bg-muted/50 rounded-lg gap-3"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm sm:text-base text-foreground truncate">{record.beneficiaryName}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground font-mono truncate">{record.beneficiaryCnic}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <Badge className="bg-primary/10 text-primary border-primary/30 text-xs">
                        {record.tokenNumber}
                      </Badge>
                      <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground mt-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(record.distributedAt), 'hh:mm a')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
  );
};

export default DistributionTracking;
