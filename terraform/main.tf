provider "aws" {
  region = var.aws_region
}

# VPC Network Configuration
resource "aws_vpc" "medisync_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name        = "medisync-vpc"
    Environment = var.environment
  }
}

# ECS Cluster for Microservices
resource "aws_ecs_cluster" "medisync_cluster" {
  name = "medisync-${var.environment}-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled" # Monitoring and logging
  }
}

# RDS PostgreSQL Database (Multi-tenant schema)
resource "aws_db_instance" "medisync_db" {
  identifier        = "medisync-${var.environment}-db"
  engine            = "postgres"
  engine_version    = "15.3"
  instance_class    = "db.t3.medium"
  allocated_storage = 50

  db_name  = "medisync_db"
  username = "medisync_admin"
  password = var.db_password

  vpc_security_group_ids = [aws_security_group.db_sg.id]
  db_subnet_group_name   = aws_db_subnet_group.medisync_subnets.name

  skip_final_snapshot = true
}

# Redis for Caching and Queues
resource "aws_elasticache_cluster" "medisync_redis" {
  cluster_id           = "medisync-${var.environment}-redis"
  engine               = "redis"
  node_type            = "cache.t3.micro"
  num_cache_nodes      = 1
  parameter_group_name = "default.redis7"
  port                 = 6379
}

# S3 Bucket for attachments/documents
resource "aws_s3_bucket" "medisync_documents" {
  bucket = "medisync-docs-${var.environment}-${random_id.bucket_suffix.hex}"
}

resource "random_id" "bucket_suffix" {
  byte_length = 4
}
