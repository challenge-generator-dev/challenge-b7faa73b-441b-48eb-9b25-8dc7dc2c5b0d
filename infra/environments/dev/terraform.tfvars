// Valores no sensibles del entorno de desarrollo.
// Las credenciales AWS se resuelven fuera de Terraform mediante AWS SSO,
// variables de entorno del proceso o el rol asignado al runner de CI/CD.
environment      = "dev"
application_name = "orders-platform"
table_name       = "orders-platform-dev-orders"

// En desarrollo se mantiene cifrado administrado por AWS para evitar
// administrar una clave KMS propia. En ambientes regulados puede inyectarse
// el ARN de una clave administrada por el cliente sin cambiar el módulo.
kms_key_arn = null

enable_point_in_time_recovery = true
stream_enabled                = true
stream_view_type              = "NEW_AND_OLD_IMAGES"

// Permite destruir y recrear el ambiente de desarrollo durante las prácticas.
// En producción este valor debe cambiarse a true junto con deletion_protection.
deletion_protection_enabled = false

gsi_projected_attributes = [
  "userId",
  "status",
  "total",
  "currency",
  "updatedAt"
]

// Si el rol de ejecución de la API ya existe, se indica su nombre para asociar
// la política generada. Con null solo se crea la política y se expone su ARN.
execution_role_name = null

additional_tags = {
  CostCenter = "engineering-training"
  Owner      = "orders-team"
  ManagedBy  = "terraform"
  DataClass  = "internal"
}