/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import AuthPage from './components/Auth';
import Layout from './components/Layout';
import Feed from './components/Feed';
import CreateTicket from './components/CreateTicket';
import TicketDetails from './components/TicketDetails';
import AdminDashboard from './components/AdminDashboard';
import { Ticket } from './types';

import ChatRooms from './components/ChatRooms';
import About from './components/About';
import ProfileSettings from './components/ProfileSettings';

function MainApp() {
  const { user, profile, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState('feed');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [ticketToClone, setTicketToClone] = useState<Ticket | null>(null);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-500 font-medium">Loading session...</div>;
  }

  if (!user || !profile) {
    return <AuthPage />;
  }

  const handleTabChange = (tab: string) => {
    setSelectedTicket(null);
    if (tab !== 'create') {
      setTicketToClone(null);
    }
    setCurrentTab(tab);
  };

  const handleSelectTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
  };

  const handleCloneTicket = (ticket: Ticket) => {
    setTicketToClone(ticket);
    setSelectedTicket(null);
    setCurrentTab('create');
  };

  const handleCancelCreate = () => {
    if (ticketToClone) {
      setSelectedTicket(ticketToClone);
      setTicketToClone(null);
    } else {
      handleTabChange('feed');
    }
  };

  return (
    <Layout currentTab={selectedTicket ? '' : currentTab} onTabChange={handleTabChange}>
      {selectedTicket ? (
        <TicketDetails 
          ticketId={selectedTicket.id} 
          onBack={() => setSelectedTicket(null)} 
          onClone={handleCloneTicket}
        />
      ) : currentTab === 'feed' ? (
        <Feed onSelectTicket={handleSelectTicket} />
      ) : currentTab === 'create' ? (
        <CreateTicket onCreated={() => handleTabChange('feed')} initialData={ticketToClone} onCancel={handleCancelCreate} />
      ) : currentTab === 'chat' ? (
        <ChatRooms />
      ) : currentTab === 'about' ? (
        <About />
      ) : currentTab === 'profile' ? (
        <ProfileSettings />
      ) : currentTab === 'admin' ? (
        ['admin', 'rep', 'comm'].includes(profile.role) ? (
          <AdminDashboard />
        ) : (
          <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-slate-100">Access Denied</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              You do not have permission to view this page.
            </p>
          </div>
        )
      ) : null}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

