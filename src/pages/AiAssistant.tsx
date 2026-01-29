
import React from 'react';
import Layout from '@/components/layout/Layout';
import ChatInterface from '@/components/ai/ChatInterface';

const AiAssistant = () => {
  return (
    <Layout>
      <div className="flex flex-col space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
          <p className="text-muted-foreground">
            Get help with assignments, explanations for concepts, career advice, and more.
          </p>
        </div>
        
        <ChatInterface />
      </div>
    </Layout>
  );
};

export default AiAssistant;
