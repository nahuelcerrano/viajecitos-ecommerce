import React, { createContext, useEffect, useRef, useState } from 'react'
import {
  ApiError,
  actualizarCantidad,
  agregarItem,
  crearCarrito,
  obtenerCarrito,
  vaciarCarrito,
} from '../services/carritoApi'

export const CartContext = createContext(null)

// El id del carrito se guarda en el navegador para recuperarlo al recargar la página.
const STORAGE_KEY = 'viajecitos.carritoId'

const leerCarritoId = () => {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

const guardarCarritoId = (id) => {
  try {
    if (id) localStorage.setItem(STORAGE_KEY, id)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // sin localStorage el carrito funciona igual, solo no sobrevive a una recarga
  }
}

export const CartProvider = ({ children }) => {
  // carrito = CarritoDto de la API { id, items, total } o null si todavía no hay carrito
  const [carrito, setCarrito] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  // Creación en curso: evita crear dos carritos si se hace click en dos "Comprar" seguidos
  const creandoCarrito = useRef(null)
  // Id del carrito actual. Se usa un ref porque se necesita apenas se crea, antes de que llegue el GET.
  const carritoIdRef = useRef(null)

  // Al iniciar: si hay un id guardado, recupera ese carrito
  useEffect(() => {
    const carritoId = leerCarritoId()

    if (!carritoId) {
      setIsLoading(false)
      return
    }

    obtenerCarrito(carritoId)
      .then((data) => {
        carritoIdRef.current = data.id
        setCarrito(data)
      })
      .catch((err) => {
        // 404: el carrito ya no existe (por ejemplo, se borró la base). Se empieza de cero.
        if (err instanceof ApiError && err.status === 404) guardarCarritoId(null)
        else setError(err.message)
      })
      .finally(() => setIsLoading(false))
  }, [])

  // Ejecuta una operación sobre el carrito y después lo vuelve a pedir a la API.
  // Devuelve true si salió bien, para que el componente pueda mostrar feedback.
  const ejecutar = async (operacion) => {
    setError(null)
    try {
      const carritoId = await operacion()
      setCarrito(await obtenerCarrito(carritoId))
      return true
    } catch (err) {
      console.error('Error en el carrito:', err)
      setError(err.message)
      return false
    }
  }

  // El carrito se crea recién con el primer producto agregado.
  const obtenerOCrearCarritoId = async () => {
    if (carritoIdRef.current) return carritoIdRef.current

    if (!creandoCarrito.current) {
      creandoCarrito.current = crearCarrito()
        .then((nuevo) => {
          carritoIdRef.current = nuevo.id
          guardarCarritoId(nuevo.id)
          return nuevo.id
        })
        .finally(() => { creandoCarrito.current = null })
    }
    return creandoCarrito.current
  }

  // item: { destinoId } o { hotelId }
  const addToCart = (item) =>
    ejecutar(async () => {
      const carritoId = await obtenerOCrearCarritoId()
      await agregarItem(carritoId, item)
      return carritoId
    })

  // cantidad 0 = quitar el ítem
  const updateQuantity = (itemId, cantidad) =>
    ejecutar(async () => {
      await actualizarCantidad(carrito.id, itemId, cantidad)
      return carrito.id
    })

  const clearCart = () =>
    ejecutar(async () => {
      await vaciarCarrito(carrito.id)
      return carrito.id
    })

  const contextValue = {
    items: carrito?.items ?? [],
    total: carrito?.total ?? 0,
    isLoading,
    error,
    addToCart,
    updateQuantity,
    clearCart,
  }

  return (
    <CartContext.Provider value={contextValue}>
      { children }
    </CartContext.Provider>
  )
}
