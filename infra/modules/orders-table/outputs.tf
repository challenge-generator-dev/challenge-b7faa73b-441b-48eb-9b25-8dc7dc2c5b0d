output "table_id" {
  description = "Identificador de la tabla DynamoDB de órdenes."
  value       = aws_dynamodb_table.orders.id
}

output "table_name" {
  description = "Nombre físico de la tabla; se inyecta a la API como variable de entorno."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN de la tabla, útil para construir políticas adicionales o alarmas."
  value       = aws_dynamodb_table.orders.arn
}

output "stream_arn" {
  description = "ARN del stream de la tabla cuando está habilitado; null en caso contrario."
  value       = try(aws_dynamodb_table.orders.stream_arn, null)
}

output "gsi_name" {
  description = "Nombre del índice global secundario de listado por tipo y fecha de creación."
  value       = var.gsi_name
}

output "gsi_arn" {
  description = "ARN del índice global secundario de listado; las consultas del listado deben apuntar a este recurso."
  value       = "${aws_dynamodb_table.orders.arn}/index/${var.gsi_name}"
}

output "policy_arn" {
  description = "ARN de la política IAM de acceso a la tabla y a su índice."
  value       = aws_iam_policy.orders_table_access.arn
}

output "policy_name" {
  description = "Nombre de la política IAM creada por el módulo."
  value       = aws_iam_policy.orders_table_access.name
}

output "policy_id" {
  description = "Identificador único de la política IAM creada por el módulo."
  value       = aws_iam_policy.orders_table_access.policy_id
}