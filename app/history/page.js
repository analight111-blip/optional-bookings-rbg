'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import Link from 'next/link';

export default function SubmissionHistory() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/all-submissions');
      const data = await response.json();
      setSubmissions(data.submissions || []);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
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

  const exportToCSV = () => {
    const headers = ['Group', 'Optional', 'Tour Leader', 'Tourists', 'Event Date', 'Submitted At'];
    const rows = submissions.map(sub => [
      sub.group_name,
      sub.optional_name,
      sub.tour_leader_name,
      sub.pax_count,
      formatDateTime(sub.event_datetime),
      formatDateTime(sub.submitted_at)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `optional-bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const printDocument = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg print:bg-white print:text-black">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl font-bold">Submission History</CardTitle>
                <CardDescription className="text-blue-100 print:text-gray-600">
                  Complete record of all optional bookings
                </CardDescription>
              </div>
              <div className="flex gap-2 print:hidden">
                <Button
                  onClick={exportToCSV}
                  variant="secondary"
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </Button>
                <Button
                  onClick={printDocument}
                  variant="secondary"
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Print
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="mt-6">
            <div className="mb-6 print:hidden">
              <Link href="/">
                <Button variant="outline" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Submission Form
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading submissions...</p>
              </div>
            ) : submissions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No submissions found yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b-2 border-gray-300">
                      <th className="text-left p-3 font-semibold">Group</th>
                      <th className="text-left p-3 font-semibold">Optional</th>
                      <th className="text-left p-3 font-semibold">Tour Leader</th>
                      <th className="text-left p-3 font-semibold">Tourists</th>
                      <th className="text-left p-3 font-semibold">Event Date</th>
                      <th className="text-left p-3 font-semibold">Submitted At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((submission, index) => (
                      <tr
                        key={submission.id}
                        className={`border-b hover:bg-gray-50 ${
                          index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                        }`}
                      >
                        <td className="p-3 font-medium">{submission.group_name}</td>
                        <td className="p-3">{submission.optional_name}</td>
                        <td className="p-3">{submission.tour_leader_name}</td>
                        <td className="p-3 font-semibold text-blue-600">
                          {submission.pax_count}
                        </td>
                        <td className="p-3 text-sm">
                          {formatDateTime(submission.event_datetime)}
                        </td>
                        <td className="p-3 text-sm text-gray-600">
                          {formatDateTime(submission.submitted_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 text-sm text-gray-600">
                  <p className="font-semibold">Total Submissions: {submissions.length}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <style jsx global>{`
        @media print {
          .print\\:hidden {
            display: none !important;
          }
          .print\\:bg-white {
            background: white !important;
          }
          .print\\:text-black {
            color: black !important;
          }
          .print\\:text-gray-600 {
            color: #4b5563 !important;
          }
          body {
            background: white;
          }
        }
      `}</style>
    </div>
  );
}