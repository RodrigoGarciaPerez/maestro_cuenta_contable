import { z } from 'zod'

export const agenteSchema = z.object({
  id: z.number().optional(),
  codigo: z
    .string()
    .min(1, 'El código es requerido')
    .max(20, 'El código no puede exceder 20 caracteres'),
  nombre: z
    .string()
    .min(1, 'El nombre es requerido')
    .max(100, 'El nombre no puede exceder 100 caracteres'),
  correo: z
    .string()
    .min(1, 'El correo es requerido')
    .email('Ingrese un correo electrónico válido'),
  telefono: z
    .string()
    .min(7, 'El teléfono debe tener al menos 7 caracteres')
    .max(20, 'El teléfono no puede exceder 20 caracteres'),
  especialidad: z.enum(['Ventas', 'Soporte', 'Operaciones', 'Desarrollo'], {
    required_error: 'La especialidad es requerida',
    invalid_type_error: 'Especialidad inválida',
  }),
  estado: z.enum(['Activo', 'Inactivo', 'Suspendido'], {
    required_error: 'El estado es requerido',
    invalid_type_error: 'Estado inválido',
  }),
  fechaIngreso: z.string().min(1, 'La fecha de ingreso es requerida'),
})

export type AgenteFormValues = z.infer<typeof agenteSchema>
