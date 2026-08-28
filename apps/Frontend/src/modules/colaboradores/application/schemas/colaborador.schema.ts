import { z } from 'zod'

export const colaboradorSchema = z.object({
  id: z.number().optional(),
  identificacion: z
    .string()
    .min(6, 'La identificación debe tener al menos 6 caracteres')
    .max(10, 'La identificación no puede exceder 10 caracteres'),
  nombres: z
    .string()
    .min(1, 'Los nombres son requeridos')
    .max(100, 'Los nombres no pueden exceder 100 caracteres'),
  apellidos: z
    .string()
    .min(1, 'Los apellidos son requeridos')
    .max(100, 'Los apellidos no pueden exceder 100 caracteres'),
  cargo: z.enum(['Analista', 'Coordinador', 'Director', 'Auxiliar', 'Gerente'], {
    required_error: 'El cargo es requerido',
    invalid_type_error: 'Cargo inválido',
  }),
  departamento: z.enum(['TI', 'Comercial', 'RRHH', 'Finanzas', 'Operaciones'], {
    required_error: 'El departamento es requerido',
    invalid_type_error: 'Departamento inválido',
  }),
  salario: z.coerce
    .number({ invalid_type_error: 'El salario debe ser un número' })
    .min(1, 'El salario debe ser mayor a 0'),
  estado: z.enum(['Activo', 'Inactivo'], {
    required_error: 'El estado es requerido',
    invalid_type_error: 'Estado inválido',
  }),
})

export type ColaboradorFormValues = z.infer<typeof colaboradorSchema>
