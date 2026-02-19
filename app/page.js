'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, CheckCircle2, FileText, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';

export default function Home() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const [tourLeaderName, setTourLeaderName] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [groups, setGroups] = useState([]);
  const [optionals, setOptionals] = useState([]);
  const [paxCounts, setPaxCounts] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Fetch groups on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchGroups();
    }
  }, [isAuthenticated]);

  // Fetch optionals when group is selected
  useEffect(() => {
    if (selectedGroup && isAuthenticated) {
      fetchOptionals(selectedGroup);
    }
  }, [selectedGroup, isAuthenticated]);

  const fetchGroups = async () => {
    try {
      const response = await fetch('/api/groups');
      const data = await response.json();
      setGroups(data.groups || []);
    } catch (error) {
      console.error('Error fetching groups:', error);
    }
  };

  const fetchOptionals = async (groupId) => {
    try {
      const response = await fetch(`/api/optionals?groupId=${groupId}`);
      const data = await response.json();
      setOptionals(data.optionals || []);
      
      // Pre-fill existing submissions
      const counts = {};
      data.optionals.forEach(opt => {
        if (opt.pax_count !== null) {
          counts[opt.id] = opt.pax_count;
          if (opt.tour_leader_name && !tourLeaderName) {
            setTourLeaderName(opt.tour_leader_name);
          }
        }
      });
      setPaxCounts(counts);
    } catch (error) {
      console.error('Error fetching optionals:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      // Submit for each optional that has a pax count
      const submissions = [];
      for (const optional of optionals) {
        const paxCount = paxCounts[optional.id];
        if (paxCount !== undefined && paxCount !== '') {
          submissions.push(
            fetch('/api/submissions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                optionalId: optional.id,
                tourLeaderName,
                paxCount: parseInt(paxCount)
              })
            })
          );
        }
      }

      const results = await Promise.all(submissions);
      const errors = [];
      
      for (const result of results) {
        if (!result.ok) {
          const errorData = await result.json();
          errors.push(errorData.error);
        }
      }

      if (errors.length > 0) {
        setMessage({ type: 'error', text: errors[0] });
      } else {
        setMessage({ type: 'success', text: 'Submissions saved successfully!' });
        // Refresh optionals to show updated data
        fetchOptionals(selectedGroup);
      }
    } catch (error) {
      console.error('Error submitting:', error);
      setMessage({ type: 'error', text: 'Failed to submit. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const isDeadlinePassed = (deadlineStr) => {
    const now = new Date();
    const deadline = new Date(deadlineStr);
    return now > deadline;
  };

  const formatDateTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const anyDeadlinePassed = optionals.some(opt => isDeadlinePassed(opt.deadline_datetime));

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // If not authenticated, useAuth will redirect to login
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-xl">
          <CardHeader className="bg-white border-b-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img src="/logo.png" alt="Eastern European Experience" className="h-24 w-auto" />
                <div>
                  <CardTitle className="text-xl font-bold text-gray-800">OPTIONAL BOOKINGS RBG GROUPS</CardTitle>
                  <CardDescription className="text-gray-600 text-sm">
                    Submit tourist counts for optional activities
                  </CardDescription>
                </div>
              </div>
              <div className="flex gap-2">
                <Link href="/history">
                  <Button variant="outline" className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    View History
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  onClick={logout}
                  className="flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="mt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Tour Leader Name */}
              <div className="space-y-2">
                <Label htmlFor="tourLeader" className="text-lg font-semibold">
                  Tour Leader Name
                </Label>
                <Input
                  id="tourLeader"
                  value={tourLeaderName}
                  onChange={(e) => setTourLeaderName(e.target.value)}
                  placeholder="Enter your name"
                  required
                  className="text-lg"
                />
              </div>

              {/* Group Selection */}
              <div className="space-y-2">
                <Label htmlFor="group" className="text-lg font-semibold">
                  Select Group
                </Label>
                <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                  <SelectTrigger className="text-lg">
                    <SelectValue placeholder="Choose your group" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id.toString()}>
                        {group.name} - {group.rbg_code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Optionals */}
              {selectedGroup && optionals.length > 0 && (
                <div className="space-y-4 mt-8">
                  <h3 className="text-xl font-bold text-gray-800">Optional Activities</h3>
                  
                  {optionals.map((optional, index) => {
                    const deadlinePassed = isDeadlinePassed(optional.deadline_datetime);
                    
                    return (
                      <Card key={optional.id} className={`${deadlinePassed ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}>
                        <CardHeader>
                          <CardTitle className="text-lg">
                            Optional {index + 1} - {optional.name}
                          </CardTitle>
                          <CardDescription>
                            <div className="space-y-1 text-sm">
                              <p>Event: {formatDateTime(optional.event_datetime)}</p>
                              <p className={deadlinePassed ? 'text-red-600 font-semibold' : ''}>
                                Deadline: {formatDateTime(optional.deadline_datetime)}
                              </p>
                            </div>
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          {deadlinePassed ? (
                            <Alert variant="destructive">
                              <AlertCircle className="h-4 w-4" />
                              <AlertDescription className="font-semibold">
                                Less than 48 hrs before event, no modifications can be made
                              </AlertDescription>
                            </Alert>
                          ) : (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label htmlFor={`pax-${optional.id}`}>Number of Tourists</Label>
                                <span className="text-sm text-red-600 font-semibold">Minimum 5 pax</span>
                              </div>
                              <Input
                                id={`pax-${optional.id}`}
                                type="number"
                                min="5"
                                value={paxCounts[optional.id] || ''}
                                onChange={(e) => setPaxCounts({
                                  ...paxCounts,
                                  [optional.id]: e.target.value
                                })}
                                placeholder="Enter tourist count"
                                className="text-lg"
                              />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}

              {/* Submit Button */}
              {selectedGroup && optionals.length > 0 && !anyDeadlinePassed && (
                <Button 
                  type="submit" 
                  disabled={loading || !tourLeaderName}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-lg py-6"
                >
                  {loading ? 'Submitting...' : 'Submit Bookings'}
                </Button>
              )}

              {/* Messages */}
              {message && (
                <Alert variant={message.type === 'error' ? 'destructive' : 'default'} className={message.type === 'success' ? 'border-green-500 bg-green-50' : ''}>
                  {message.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertDescription className={message.type === 'success' ? 'text-green-800' : ''}>
                    {message.text}
                  </AlertDescription>
                </Alert>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
