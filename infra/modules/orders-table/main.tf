locals {
  common_tags = merge(
    {
      Application = var.application_name
      Environment = var.environment
      ManagedBy   = "terraform"
      Component   = "orders-table"
    },
    var.additional_tags,
  )
}

# Tabla de órdenes con clave de partición orderId. El atributo entityType
# permite que el índice global liste las órdenes por tipo y fecha de creación
# sin necesidad de ejecutar un Scan sobre toda la tabla.
resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = var.partition_key_name

  stream_enabled   = var.stream_enabled
  stream_view_type = var.stream_enabled ? var.stream_view_type : null

  deletion_protection_enabled = var.deletion_protection_enabled

  attribute {
    name = var.partition_key_name
    type = "S"
  }

  attribute {
    name = var.entity_type_attribute_name
    type = "S"
  }

  attribute {
    name = var.created_at_attribute_name
    type = "S"
  }

  global_secondary_index {
    name               = var.gsi_name
    hash_key           = var.entity_type_attribute_name
    range_key          = var.created_at_attribute_name
    projection_type    = "INCLUDE"
    non_key_attributes = var.gsi_projected_attributes
  }

  server_side_encryption {
    enabled     = true
    kms_key_arn = var.kms_key_arn
  }

  point_in_time_recovery {
    enabled = var.enable_point_in_time_recovery
  }

  tags = local.common_tags
}