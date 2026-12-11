variable "environment" {
  description = "Ambiente de despliegue. Forma parte de las etiquetas comunes y de los nombres derivados."
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "El ambiente debe ser uno de: dev, staging, prod."
  }
}

variable "application_name" {
  description = "Nombre corto de la aplicación usado como prefijo de los recursos del módulo."
  type        = string
  default     = "orders-platform"
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes."
  type        = string

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres y solo usar letras, números, guion, guion bajo o punto."
  }
}

variable "partition_key_name" {
  description = "Nombre del atributo que actúa como clave de partición de la tabla; por defecto el identificador de la orden."
  type        = string
  default     = "orderId"
}

variable "entity_type_attribute_name" {
  description = "Atributo que clasifica el tipo de entidad del ítem y sirve como clave de partición del índice de listado."
  type        = string
  default     = "entityType"
}

variable "created_at_attribute_name" {
  description = "Atributo con la marca de tiempo ISO 8601 de creación, usado como clave de ordenación del índice de listado."
  type        = string
  default     = "createdAt"
}

variable "gsi_name" {
  description = "Nombre del índice global secundario que soporta el listado de órdenes por tipo y fecha."
  type        = string
  default     = "entityType-createdAt-index"
}

variable "gsi_projected_attributes" {
  description = "Atributos no clave proyectados en el índice para resolver el listado con una sola consulta."
  type        = list(string)
  default     = ["userId", "status", "total", "currency", "updatedAt"]
}

variable "kms_key_arn" {
  description = "ARN de la clave KMS para el cifrado del lado del servidor. Con null se usa la clave administrada por AWS para DynamoDB."
  type        = string
  default     = null
}

variable "enable_point_in_time_recovery" {
  description = "Activa PITR en la tabla para restauraciones puntuales."
  type        = bool
  default     = true
}

variable "stream_enabled" {
  description = "Activa DynamoDB Streams sobre la tabla."
  type        = bool
  default     = true
}

variable "stream_view_type" {
  description = "Tipo de imagen que publica el stream cuando está habilitado."
  type        = string
  default     = "NEW_AND_OLD_IMAGES"

  validation {
    condition     = contains(["KEYS_ONLY", "NEW_IMAGE", "OLD_IMAGE", "NEW_AND_OLD_IMAGES"], var.stream_view_type)
    error_message = "El tipo de vista del stream debe ser KEYS_ONLY, NEW_IMAGE, OLD_IMAGE o NEW_AND_OLD_IMAGES."
  }
}

variable "deletion_protection_enabled" {
  description = "Impide eliminar la tabla mientras esté activa la protección. Recomendado en producción."
  type        = bool
  default     = false
}

variable "policy_name" {
  description = "Nombre opcional de la política IAM. Si es null se deriva de la aplicación y el ambiente."
  type        = string
  default     = null
}

variable "additional_tags" {
  description = "Etiquetas adicionales que se fusionan con las comunes del módulo."
  type        = map(string)
  default     = {}
}