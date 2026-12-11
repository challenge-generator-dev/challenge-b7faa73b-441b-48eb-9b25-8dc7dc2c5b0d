output "orders_table_id" {
  description = "Identificador de la tabla DynamoDB donde se persisten las órdenes."
  value       = module.orders_table.table_id
}

output "orders_table_name" {
  description = "Nombre físico de la tabla; debe inyectarse a la API como variable de entorno."
  value       = module.orders_table.table_name
}

output "orders_table_arn" {
  description = "ARN de la tabla de órdenes para integraciones, alarmas y políticas adicionales."
  value       = module.orders_table.table_arn
}

output "orders_table_stream_arn" {
  description = "ARN del stream de cambios de la tabla; es null cuando el stream está deshabilitado."
  value       = module.orders_table.stream_arn
}

output "orders_table_gsi_name" {
  description = "Nombre del índice global secundario usado para listar órdenes por tipo y fecha de creación."
  value       = module.orders_table.gsi_name
}

output "orders_table_gsi_arn" {
  description = "ARN del índice global secundario de listado; las consultas del listado deben apuntar a este recurso."
  value       = module.orders_table.gsi_arn
}

output "orders_table_access_policy_arn" {
  description = "ARN de la política IAM de mínimo privilegio que debe asociarse al rol de ejecución de la API."
  value       = module.orders_table.policy_arn
}

output "orders_table_access_policy_name" {
  description = "Nombre de la política IAM de acceso a la tabla y a su índice."
  value       = module.orders_table.policy_name
}