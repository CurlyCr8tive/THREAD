#!/bin/bash

echo "🚀 Deploying THREAD Database Schema"
echo "=================================="
echo ""

# Supabase connection details
DB_HOST="db.zwuqdfjbzztquwyzlivy.supabase.co"
DB_USER="postgres"
DB_PORT="5432"
DB_NAME="postgres"
SCHEMA_FILE="database-schema.sql"

echo "To deploy your database schema, you need to run this command:"
echo ""
echo "psql -h $DB_HOST -U $DB_USER -d $DB_NAME < $SCHEMA_FILE"
echo ""
echo "You'll be prompted for your database password (from Supabase settings)"
echo ""
echo "===================="
echo "OR click this button in Supabase:"
echo "===================="
echo ""
echo "1. Go to: https://supabase.com/dashboard/project/zwuqdfjbzztquwyzlivy/sql/new"
echo "2. Create a New Query"
echo "3. Copy-paste the contents of: $(pwd)/$SCHEMA_FILE"
echo "4. Click the Run button"
echo ""

