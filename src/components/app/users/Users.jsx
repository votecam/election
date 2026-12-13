import React, { useState, useEffect } from 'react';
import apiService from '../../../services/apiService';
import jsPDF from 'jspdf';
import Icon from '../../common/Icon';
import DataTable from '../../common/DataTable';
import PageHeader, { HeaderButton } from '../../common/PageHeader';
import StatusBadge from '../../common/StatusBadge';
import SearchInput from '../../common/SearchInput';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [statusFilter, setStatusFilter] = useState('');

  // Fetch users from API

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        
        const response = await apiService.users.getAllCitizens(
          pagination.page,
          pagination.limit
        );
        
        
        if (response?.data?.users) {
          setUsers(response.data.users);
          setPagination(response.data.pagination || {
            total: response.data.users.length,
            page: pagination.page,
            limit: pagination.limit,
            pages: Math.ceil((response.data.pagination?.total || response.data.users.length) / pagination.limit)
          });
        } else {
          throw new Error('Invalid response format from server');
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        
        // Handle specific authentication errors
        if (error.message?.includes('Authentication required') || 
            error.message?.includes('Please log in again') ||
            error.response?.status === 401) {
          setError('Your session has expired. Please log in again.');
          setTimeout(() => window.location.href = '/login', 3000);
        } else if (error.message?.includes('Admin privileges required') ||
                   error.response?.status === 403) {
          setError('You do not have permission to view user data. Admin privileges required.');
        } else {
          setError(error.message || 'Failed to load users. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [pagination.page]);

  // Filter and sort users
  const filteredAndSortedUsers = users
    .filter(user =>
      (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.phone && user.phone.includes(searchTerm))
    )
    .filter(user =>
      !statusFilter || (statusFilter === 'active' ? user.isActive : !user.isActive)
    )
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (sortField === 'joinedDate' || sortField === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  // Helper function to wrap text
  const wrapText = (text, maxWidth, doc) => {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    
    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine + (currentLine ? ' ' : '') + words[i];
      const testWidth = doc.getTextWidth(testLine);
      
      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return lines;
  };

  // Export users to PDF
  const exportToPDF = () => {
    try {
      const doc = new jsPDF('landscape'); // Landscape orientation
      
      // Add VOTECAM logo
      const logoUrl = '/images/logo(3).png';
      doc.addImage(logoUrl, 'PNG', 20, 10, 40, 20);
      
      // Add subtitle (moved to the right of logo)
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0); // Black color
      doc.text('Users Report', 70, 25);
      
      // Add date
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 70, 35);
      
      // Add summary
      doc.setFontSize(10);
      doc.text(`Total Users: ${users.length}`, 70, 45);
      doc.text(`Active Users: ${users.filter(user => user.isActive).length}`, 70, 50);
      doc.text(`Inactive Users: ${users.filter(user => !user.isActive).length}`, 70, 55);
      
      // Add table headers
      let yPosition = 70;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      
      // Draw header background (wider for landscape)
      doc.setFillColor(34, 197, 94); // Emerald color
      doc.rect(20, yPosition - 5, 250, 8, 'F');
      
      // Header text with better spacing for landscape
      doc.setTextColor(255, 255, 255);
      doc.text('#', 22, yPosition);
      doc.text('Name', 35, yPosition);
      doc.text('Email', 80, yPosition);
      doc.text('Phone', 140, yPosition);
      doc.text('Status', 180, yPosition);
      doc.text('Verified', 210, yPosition);
      doc.text('Join Date', 240, yPosition);
      
      // Reset text color
      doc.setTextColor(0, 0, 0);
      yPosition += 10;
      
      // Add user data
      doc.setFont('helvetica', 'normal');
      users.forEach((user, index) => {
        // Alternate row background
        if (index % 2 === 0) {
          doc.setFillColor(249, 250, 251); // Light gray
          doc.rect(20, yPosition - 5, 250, 8, 'F');
        }
        
        // Row number
        doc.text((index + 1).toString(), 22, yPosition);
        
        // User name (more space in landscape)
        const userName = user.name || 'N/A';
        const nameLines = wrapText(userName, 40, doc); // More space for names
        
        if (nameLines.length > 1) {
          doc.text(nameLines[0].substring(0, 35) + '...', 35, yPosition);
        } else {
          doc.text(userName, 35, yPosition);
        }
        
        // Email (much more space in landscape)
        const userEmail = user.email || 'N/A';
        const emailLines = wrapText(userEmail, 55, doc); // Much more space for emails
        
        if (emailLines.length > 1) {
          doc.text(emailLines[0].substring(0, 50) + '...', 80, yPosition);
        } else {
          doc.text(userEmail, 80, yPosition);
        }
        
        // Phone
        doc.text(user.phone || 'N/A', 140, yPosition);
        
        // Status
        doc.text(user.isActive ? 'Active' : 'Inactive', 180, yPosition);
        
        // Verified
        doc.text(user.isVerified ? 'Yes' : 'No', 210, yPosition);
        
        // Join Date
        doc.text(formatDate(user.createdAt), 240, yPosition);
        
        yPosition += 10;
        
        // Check if we need a new page (adjusted for landscape)
        if (yPosition > 180) {
          doc.addPage('landscape');
          yPosition = 20;
        }
      });
      
      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        
        // Add small logo in footer
        doc.addImage(logoUrl, 'PNG', 20, doc.internal.pageSize.height - 15, 15, 8);
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${i} of ${pageCount}`, 40, doc.internal.pageSize.height - 10);
        doc.text('Generated by VOTECAM Election Management System', doc.internal.pageSize.width - 120, doc.internal.pageSize.height - 10);
      }
      
      // Save the PDF
      doc.save(`votecam-users-report-${new Date().toISOString().split('T')[0]}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusBadge = (status) => {
    return status === 'active' 
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
      : 'bg-red-100 text-red-800 border-red-200';
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) {
      return (
        <Icon name="sort" className="w-4 h-4 text-gray-400" />
      );
    }
    
    return sortDirection === 'asc' ? (
      <Icon name="sort-asc" className="w-4 h-4 text-emerald-600" />
    ) : (
      <Icon name="sort-desc" className="w-4 h-4 text-emerald-600" />
    );
  };

  // Skeleton loader component
  const SkeletonLoader = () => (
    <div className="min-h-screen bg-white py-8">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Header Skeleton */}
        <div className="w-full">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
            <div>
              <div className="h-10 w-32 bg-gray-200 rounded animate-pulse mb-2"></div>
              <div className="h-1 w-24 bg-gray-200 rounded animate-pulse mb-2"></div>
              <div className="h-5 w-64 bg-gray-200 rounded animate-pulse"></div>
            </div>
            <div className="h-10 w-32 bg-gray-200 rounded animate-pulse mt-4 md:mt-0"></div>
          </div>
        </div>

        {/* Search Bar Skeleton */}
        <div className="bg-white rounded-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="h-10 w-96 bg-gray-200 rounded-lg animate-pulse"></div>
            <div className="flex items-center space-x-3">
              <div className="h-10 w-20 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Table Skeleton */}
        <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  {[...Array(6)].map((_, i) => (
                    <th key={i} className="px-3 py-5">
                      <div className="h-5 w-24 bg-gray-200 rounded animate-pulse"></div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {[...Array(8)].map((_, i) => (
                  <tr key={i}>
                    <td className="px-3 py-3">
                      <div className="h-5 w-8 bg-gray-200 rounded animate-pulse mx-auto"></div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-5 w-32 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-5 w-48 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-5 w-36 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="h-5 w-40 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="h-7 w-20 bg-gray-200 rounded-full animate-pulse mx-auto"></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-7xl mx-auto">
        <PageHeader
          title="Users"
          description="Manage and view all system users"
          actions={<HeaderButton onClick={exportToPDF} icon="export">Export Users</HeaderButton>}
        />

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-sm border border-red-200 bg-white px-4 py-3 text-sm text-red-700">
            <Icon name="x-circle" className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Search and filters, one row */}
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput className="flex-1" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search users by name, email, or phone number..." onClear={() => setSearchTerm('')} />
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Icon name="filter" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
                className="h-10 appearance-none rounded-lg border border-gray-300 bg-white pl-9 pr-9 text-sm text-gray-700 cursor-pointer transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              >
                <option value="createdAt">Join Date</option>
                <option value="name">Name</option>
                <option value="email">Email</option>
              </select>
              <Icon name="chevron-down" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            </div>
            <div className="relative">
              <Icon name="sort" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <select
                value={sortDirection}
                onChange={(e) => setSortDirection(e.target.value)}
                className="h-10 appearance-none rounded-lg border border-gray-300 bg-white pl-9 pr-9 text-sm text-gray-700 cursor-pointer transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
              <Icon name="chevron-down" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            </div>
            <div className="relative">
              <Icon name="filter" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 appearance-none rounded-lg border border-gray-300 bg-white pl-9 pr-9 text-sm text-gray-700 cursor-pointer transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <Icon name="chevron-down" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            </div>
          </div>
        </div>

        {/* Users Table */}
        <DataTable
          loading={loading}
          rows={loading ? [] : filteredAndSortedUsers}
          minWidth="860px"
          empty={{ icon: 'users', title: 'No users found', text: searchTerm ? 'No users match your search criteria.' : 'No users have been registered yet.' }}
          pagination={{
            page: pagination.page,
            totalPages: pagination.pages,
            totalItems: pagination.total,
            pageSize: pagination.limit,
            onPageChange: handlePageChange,
          }}
          columns={[
            { key: 'n', header: '#', headerClassName: 'w-12', render: (_, i) => <span className="text-gray-400">{(pagination.page - 1) * pagination.limit + i + 1}</span> },
            { key: 'name', header: (
                <button type="button" onClick={() => handleSort('name')} className="inline-flex items-center gap-1.5 uppercase hover:text-gray-700">
                  User <SortIcon field="name" />
                </button>
              ), className: 'whitespace-nowrap', render: (u) => <span className="font-medium text-gray-900">{u.name}</span> },
            { key: 'email', header: (
                <button type="button" onClick={() => handleSort('email')} className="inline-flex items-center gap-1.5 uppercase hover:text-gray-700">
                  Email <SortIcon field="email" />
                </button>
              ), render: (u) => <div className="max-w-[260px] truncate" title={u.email}>{u.email}</div> },
            { key: 'phone', header: 'Phone', className: 'whitespace-nowrap', render: (u) => u.phone || '–' },
            { key: 'createdAt', header: (
                <button type="button" onClick={() => handleSort('createdAt')} className="inline-flex items-center gap-1.5 uppercase hover:text-gray-700">
                  Joined date <SortIcon field="createdAt" />
                </button>
              ), className: 'whitespace-nowrap', render: (u) => formatDate(u.createdAt) },
            { key: 'status', header: 'Status', className: 'whitespace-nowrap', render: (u) => <StatusBadge status={u.isActive ? 'active' : 'inactive'} /> },
          ]}
        />
    </div>
  );
};

export default Users;