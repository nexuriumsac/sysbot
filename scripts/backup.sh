#!/bin/bash

BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo "💾 SYST Backup Script"
echo "===================="

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup PostgreSQL
echo "📦 Backing up PostgreSQL..."
docker-compose exec -T postgres pg_dump -U syst_user syst_db > "$BACKUP_DIR/postgres_$TIMESTAMP.sql"

if [ $? -eq 0 ]; then
    echo "✅ PostgreSQL backup completed: postgres_$TIMESTAMP.sql"
else
    echo "❌ PostgreSQL backup failed"
    exit 1
fi

# Backup uploads directory
echo "📦 Backing up uploads..."
tar -czf "$BACKUP_DIR/uploads_$TIMESTAMP.tar.gz" ./uploads

if [ $? -eq 0 ]; then
    echo "✅ Uploads backup completed: uploads_$TIMESTAMP.tar.gz"
else
    echo "❌ Uploads backup failed"
fi

# Backup .env file
echo "📦 Backing up .env..."
cp .env "$BACKUP_DIR/env_$TIMESTAMP.backup"

if [ $? -eq 0 ]; then
    echo "✅ .env backup completed: env_$TIMESTAMP.backup"
else
    echo "❌ .env backup failed"
fi

# Clean old backups (keep last 7 days)
echo "🧹 Cleaning old backups..."
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "*.backup" -mtime +7 -delete

echo ""
echo "✅ Backup completed successfully!"
echo "Backup location: $BACKUP_DIR"
echo ""
