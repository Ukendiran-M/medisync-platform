variable "aws_region" {
  description = "AWS region for deployment"
  default     = "us-east-1"
}

variable "environment" {
  description = "Deployment environment (e.g., prod, staging)"
  default     = "staging"
}

variable "db_password" {
  description = "RDS Postgres Master Password"
  type        = string
  sensitive   = true
}
