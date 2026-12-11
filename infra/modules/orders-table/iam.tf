# Política de mínimo privilegio para el acceso a datos de la API de órdenes.
# Las operaciones de ítems se limitan al ARN de la tabla y las consultas por
# índice se limitan al ARN del índice de listado; no se usan comodines de recurso.
data "aws_iam_policy_document" "orders_table_access" {
  statement {
    sid    = "OrdersTableItemOperations"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:Query",
      "dynamodb:BatchGetItem",
      "dynamodb:BatchWriteItem",
      "dynamodb:DescribeTable",
    ]

    resources = [aws_dynamodb_table.orders.arn]
  }

  statement {
    sid    = "OrdersTableIndexQueries"
    effect = "Allow"

    actions = [
      "dynamodb:Query",
    ]

    resources = [
      "${aws_dynamodb_table.orders.arn}/index/${var.gsi_name}",
    ]
  }
}

resource "aws_iam_policy" "orders_table_access" {
  name = coalesce(
    var.policy_name,
    "${var.application_name}-${var.environment}-orders-table-access",
  )

  description = "Acceso de mínimo privilegio de la API de órdenes a la tabla ${var.table_name} y a su índice de listado."
  policy      = data.aws_iam_policy_document.orders_table_access.json
  tags        = local.common_tags
}

# Para asociar la política al rol de ejecución de la API, en el módulo raíz:
#
# resource "aws_iam_role_policy_attachment" "orders_table_access" {
#   role       = var.execution_role_name
#   policy_arn = module.orders_table.policy_arn
# }
#
# El rol debe existir previamente (por ejemplo, el rol de la función Lambda,
# del servicio ECS o de la instancia que hospeda la API). No se crean roles,
# usuarios ni credenciales dentro de este módulo.