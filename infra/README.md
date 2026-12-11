# Infraestructura de órdenes en DynamoDB

Configuración Terraform de la tabla de órdenes y de su política IAM de acceso.
El módulo reutilizable aplica cifrado del lado del servidor, recuperación a un
punto en el tiempo, DynamoDB Streams, facturación bajo demanda y un índice global
secundario para consultar órdenes por tipo de entidad y fecha de creación.

## Prerrequisitos

- Terraform `>= 1.9.0, < 2.0.0`.
- AWS CLI opcional, únicamente para validar la identidad activa.
- Una cuenta AWS y credenciales temporales configuradas por AWS SSO, variables
  de entorno o el rol del runner. No se declaran access keys, secretos ni
  perfiles personales en este repositorio.
- Permisos para administrar DynamoDB, políticas IAM y, si se configura, asociar
  políticas al rol de ejecución de la API.

La identidad puede verificarse antes del despliegue con:

```bash
aws sts get-caller-identity
terraform version
```

## Despliegue del entorno de desarrollo

Ejecutar desde la raíz del proyecto:

```bash
terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -var-file="environments/dev/terraform.tfvars"
terraform apply -var-file="environments/dev/terraform.tfvars"
```

Revisar el plan antes de confirmar el `apply`. Para retirar únicamente los
recursos creados por esta configuración:

```bash
terraform destroy -var-file="environments/dev/terraform.tfvars"
```

La protección contra eliminación está desactivada en desarrollo para facilitar
los laboratorios. Debe activarse en producción y complementarse con controles
de cambio y respaldo.

## Configuración

| Variable | Valor de desarrollo | Propósito |
|---|---|---|
| `environment` | `dev` | Identifica el ambiente y forma parte de nombres y etiquetas. |
| `application_name` | `orders-platform` | Prefijo común de la aplicación. |
| `table_name` | `orders-platform-dev-orders` | Nombre físico de la tabla. |
| `kms_key_arn` | `null` | Usa la clave administrada por AWS para DynamoDB. |
| `enable_point_in_time_recovery` | `true` | Habilita restauraciones puntuales. |
| `stream_enabled` | `true` | Publica cambios de los ítems en DynamoDB Streams. |
| `stream_view_type` | `NEW_AND_OLD_IMAGES` | Entrega la imagen anterior y la nueva de cada cambio. |
| `deletion_protection_enabled` | `false` | Permite destruir el ambiente de práctica. |
| `gsi_projected_attributes` | atributos de listado | Evita lecturas adicionales al consultar órdenes. |
| `execution_role_name` | `null` | Rol existente al que se asociará la política; si es nulo, no se crea la asociación. |
| `additional_tags` | etiquetas del equipo | Complementa las etiquetas comunes de gobierno. |

El índice `entityType-createdAt-index` utiliza `entityType` como clave de
partición y `createdAt` como clave de ordenación. Las consultas de listado deben
apuntar al índice, no ejecutar un escaneo completo de la tabla.

## Salidas

- `orders_table_name`: nombre que la API debe recibir como variable de entorno.
- `orders_table_arn`: ARN de la tabla para integraciones y alarmas.
- `orders_table_stream_arn`: ARN del stream para consumidores autorizados.
- `orders_access_policy_arn`: ARN de la política IAM de mínimo privilegio.

Para consultarlas después del despliegue:

```bash
terraform output
terraform output orders_table_name
```

## Asociación con la API

La aplicación no necesita credenciales estáticas. Su rol de ejecución debe tener
asociada la política expuesta por `orders_access_policy_arn`. Si el rol ya existe,
configurar `execution_role_name` con su nombre antes de aplicar. El nombre de la
tabla se inyecta en tiempo de ejecución mediante `ORDERS_TABLE_NAME`, tomando el
valor de `orders_table_name`.

El estado remoto debe configurarse en un backend con cifrado, bloqueo y control
de acceso. La carpeta `.terraform`, los archivos de estado y cualquier archivo
local con valores sensibles permanecen fuera del control de versiones.