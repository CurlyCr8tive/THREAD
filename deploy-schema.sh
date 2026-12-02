#!/bin/bash
# Quick deployment script for Supabase schema
# This deploys the database schema to your Supabase project

set -e

PROJECT_ID="zwuqdfjbzztquwyzlivy"
SUPABASE_URL="https://zwuqdfjbzztquwyzlivy.supabase.co"

echo "🚀 Deploying THREAD database schema to Supabase..."
echo "Project ID: $PROJECT_ID"
echo "Project URL: $SUPABASE_URL"
echo ""
echo "⚠️  You need to:"
echo "1. Go to: https://supabase.com/dashboard/project/$PROJECT_ID/sql/new"
echo "2. Copy the entire contents of database-schema.sql"
echo "3. Paste into Supabase SQL Editor"
echo "4. Click 'Run' button"
echo ""
echo "📋 Database schema file:"
echo "   File: $(pwd)/database-schema.sql"
echo ""
echo "✅ After deployment, verify tables in Table Editor:"
echo "   https://supabase.com/dashboard/project/$PROJECT_ID/editor"
echo ""
echo "🛡️  Then enable RLS policies on each table (Step 2)"
echo ""
