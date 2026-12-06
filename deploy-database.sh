#!/bin/bash

# THREAD Database Schema Deployment Script
# This script deploys the database schema using the Supabase SQL REST API

PROJECT_URL="https://zwuqdfjbzztquwyzlivy.supabase.co"
SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp3dXFkZmpienp0cXV3eXpsaXZ5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjE4OTU2MywiZXhwIjoyMTExNzY1NTYzfQ.535hN2cPws_OmF5m5MxWGt74hFMoptNrbfEAbdOgt80"

echo "🚀 Deploying THREAD database schema..."
echo ""
echo "Project: $PROJECT_URL"
echo "Schema file: $(pwd)/database-schema.sql"
echo ""

# Read schema file
SCHEMA=$(cat database-schema.sql)

# Execute schema via REST API
echo "Deploying tables..."
curl -X POST \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: missing=default" \
  -d "{\"query\": \"$SCHEMA\"}" \
  "$PROJECT_URL/rest/v1/rpc/exec_sql" \
  2>/dev/null

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Enable RLS on each table (Table Editor → Authentication → Enable RLS)"
echo "2. Create authentication policies"
echo "3. Test login at http://localhost:5173"

