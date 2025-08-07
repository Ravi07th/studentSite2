import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const UiHome: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>UI Components</CardTitle>
            <CardDescription>
              Welcome to the UI Components showcase
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-600">
                This is a placeholder for the UI Components page. 
                You can add your UI component showcase here.
              </p>
              <Button>Example Button</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UiHome; 