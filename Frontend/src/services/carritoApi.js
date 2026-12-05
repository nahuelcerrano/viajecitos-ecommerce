// Acceso a la API del carrito. Los componentes no usan fetch directo: llaman a estas funciones.
// Las operaciones que modifican devuelven 204 sin cuerpo; después hay que pedir el carrito con obtener().

const BASE_URL = '/api/carrito'

// Error con el status HTTP, para poder distinguir un 404 (carrito inexistente) del resto.
export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!response.ok) {
    // La API responde ProblemDetails: { status, title, detail } (o errors por campo en los 400 de validación)
    let message = `Error ${response.status}`
    try {
      const problem = await response.json()
      message = problem.detail || problem.title || message
    } catch {
      // respuesta sin cuerpo JSON: queda el mensaje genérico
    }
    throw new ApiError(response.status, message)
  }

  return response.status === 204 ? null : response.json()
}

export const crearCarrito = () =>
  request(BASE_URL, { method: 'POST' })

export const obtenerCarrito = (carritoId) =>
  request(`${BASE_URL}/${carritoId}`)

// item: { destinoId } o { hotelId }
export const agregarItem = (carritoId, item, cantidad = 1) =>
  request(`${BASE_URL}/${carritoId}/items`, {
    method: 'POST',
    body: JSON.stringify({ ...item, cantidad }),
  })

// cantidad 0 = quitar el ítem
export const actualizarCantidad = (carritoId, itemId, cantidad) =>
  request(`${BASE_URL}/${carritoId}/items/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify({ cantidad }),
  })

export const vaciarCarrito = (carritoId) =>
  request(`${BASE_URL}/${carritoId}/items`, { method: 'DELETE' })
