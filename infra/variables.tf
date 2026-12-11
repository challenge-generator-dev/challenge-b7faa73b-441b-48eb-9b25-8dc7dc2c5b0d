# Variables de entrada del módulo raíz. Los valores concretos por ambiente
# viven en environments/<ambiente>/terraform.tfvars; aquí solo se declara
# el contrato, con valores por defecto seguros para desarrollo.

variable "environment" {
  description = "Ambiente de despliegue de la infraestructura (dev, staging o prod). Se usa en nombres y etiquetas."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "El ambiente debe ser uno de: dev, staging, prod."
  }
}

variable "application_name" {
  description = "Nombre corto de la aplicación. Se usa como prefijo en los nombres físicos de los recursos."
  type        = string
  default     = "orders-platform"

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.application_name))
    error_message = "El nombre de la aplicación solo admite minúsculas, números y guiones."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB donde se persisten las órdenes de compra."
  type        = string
  default     = "orders"

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres y solo usar letras, números, guion, guion bajo o punto."
  }
}

variable "kms_key_arn" {
  description = "ARN de una clave KMS administrada por el cliente para cifrar la tabla. Si es null se usa la clave administrada por AWS."
  type        = string
  default     = null
}

variable "enable_point_in_time_recovery" {
  description = "Habilita la recuperación a un punto en el tiempo (PITR) para restaurar la tabla ante borrados accidentales."
  type        = bool
  default     = true
}

variable "stream_enabled" {
  description = "Habilita DynamoDB Streams sobre la tabla para reaccionar a cambios en las órdenes."
  type        = bool
  default     = true
}

variable "stream_view_type" {
  description = "Contenido que publica el stream por cada cambio en un ítem de la tabla."
  type        = string
  default     = "NEW_AND_OLD_IMAGES"

  validation {
    condition     = contains(["KEYS_ONLY", "NEW_IMAGE", "OLD_IMAGE", "NEW_AND_OLD_IMAGES"], var.stream_view_type)
    error_message = "El tipo de vista del stream debe ser KEYS_ONLY, NEW_IMAGE, OLD_IMAGE o NEW_AND_OLD_IMAGES."
  }
}

variable "deletion_protection_enabled" {
  description = "Protege la tabla contra borrados accidentales. Se recomienda activarlo en ambientes productivos."
  type        = bool
  default     = false
}

variable "gsi_projected_attributes" {
  description = "Atributos que el índice de listado proyecta además de las claves, para evitar lecturas adicionales a la tabla."
  type        = list(string)
  default     = ["userId", "status", "total", "currency", "updatedAt"]
}

variable "execution_role_name" {
  description = "Nombre del rol IAM de ejecución de la API al que se le adjunta la política de la tabla. Si es null no se asocia ningún rol."
  type        = string
  default     = null
}

variable "additional_tags" {
  description = "Etiquetas adicionales que se fusionan con las etiquetas comunes de ambiente y aplicación."
  type        = map(string)
  default     = {}
}