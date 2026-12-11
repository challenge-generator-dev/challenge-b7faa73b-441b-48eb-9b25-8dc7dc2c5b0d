# Composición raíz de la infraestructura de órdenes.
# El provider AWS y las versiones requeridas se fijan en providers.tf y versions.tf.
# Las credenciales se resuelven mediante la cadena estándar del proveedor AWS;
# no se declaran access keys, secretos ni perfiles personales en este código.

locals {
  orders_table_tags = merge(
    {
      managed_by = "terraform"
      component  = "orders-table"
    },
    var.additional_tags
  )
}

module "orders_table" {
  source = "./modules/orders-table"

  environment      = var.environment
  application_name = var.application_name
  table_name       = var.table_name

  gsi_projected_attributes = var.gsi_projected_attributes

  kms_key_arn                   = var.kms_key_arn
  enable_point_in_time_recovery = var.enable_point_in_time_recovery
  stream_enabled                = var.stream_enabled
  stream_view_type              = var.stream_view_type
  deletion_protection_enabled   = var.deletion_protection_enabled

  additional_tags = local.orders_table_tags
}

# La política de acceso se genera dentro del módulo y queda disponible como output.
# Su asociación con el rol de ejecución de la API se realiza en el componente que
# administra ese rol, por ejemplo con:
# aws iam attach-role-policy --role-name <rol-de-ejecucion> --policy-arn <arn-de-la-politica>
# De este modo la tabla no depende del ciclo de vida del cómputo que la consume.