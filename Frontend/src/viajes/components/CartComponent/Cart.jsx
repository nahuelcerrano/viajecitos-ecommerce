import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom';

import { CartContext } from '../../../context/Cart'
import { PageHeader } from '../HeroBanner/PageHeader';
import { CartItem } from './CartItem';

const checkoutButton = 'm-2.5 h-20 w-[150px] cursor-pointer rounded-lg border-none bg-[#131313] text-white'

export const Cart = () => {
  
  const { items, total, isLoading, error, clearCart } = useContext(CartContext)
  const navigate = useNavigate()

  return (
    <>
      <PageHeader page='cart' />
      <section className='flex flex-col items-center justify-center py-16'>
        <h1 className='text-2xl font-medium mb-5'>Carrito de Compras</h1>

        {
          error && (
            <p className='mb-5 rounded-lg bg-danger-50 px-4 py-2 text-danger'>{ error }</p>
          )
        }

        {
          isLoading ? (
            <h2 className='text-lg mb-5'>Cargando carrito...</h2>
          ) : items.length > 0 ? (
            <>
              <ul className='flex flex-col items-center justify-center text-[14px] font-normal leading-[60px]'>
                {
                  items.map(item => (
                    <CartItem
                      key={item.id}
                      {...item}
                    />
                  ))
                }
              </ul>

              <div className='text-xl mb-5'>
                <p className='flex justify-center pb-5'>Total: ${total}</p>
                <button className={checkoutButton} onClick={() => navigate('/viajes/destinos')}>Seguir comprando</button>
                <button className={checkoutButton} onClick={() => clearCart()}>Terminar compra</button>
              </div>
            </>
          ) : (
            <h2 className='text-lg font-medium mb-5'>Tu carrito de compras se encuentra vacio</h2>
          )
        }
      </section>
    </>
  )
}
