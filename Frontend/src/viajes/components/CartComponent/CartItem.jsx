import React, { useContext } from 'react'
import { CartContext } from '../../../context/Cart'
import { Button, Card, CardBody, Image } from '@heroui/react'

const MAX_CANTIDAD = 99 // máximo por producto que acepta la API

// Props = ItemCarritoDto de la API
export const CartItem = ({
  id,
  nombre,
  imagen,
  cantidad,
  precioUnitario,
  subtotal,
}) => {

  const { updateQuantity } = useContext(CartContext)

  return (
    <li className='max-w-site mx-auto cursor-pointer px-2.5'>
      <Card
        isBlurred
        className="border-none bg-background/60 dark:bg-default-100/50 mb-10"
        shadow="sm"
        radius='sm'
      >
        <CardBody>
          <div className="grid grid-cols-2 grid-rows-1 gap-0 items-center justify-center">
            <div className="relative row-span-2 pr-5">
              <Image
                alt={ nombre }
                className="object-cover"
                shadow="md"
                src={ imagen }
                width="360px"
                height='240px'
              />
            </div>

            <div className="col-span-1">
              <p className="text-lg font-extrabold">{ nombre }</p>
              <p className='text-lg'>Precio: <b>${ precioUnitario }</b></p>
              <p className='text-lg'>Subtotal: <b>${ subtotal }</b></p>
            </div>

            <div className='col-span-1'>
              <Button
                size='sm'
                color='success'
                radius='sm'
                className='text-lg font-medium'
                onClick={() => updateQuantity(id, cantidad - 1)}
              >
                -
              </Button>
              <span className='mx-4 text-lg font-medium'>{ cantidad }</span>
              <Button
                size='sm'
                color='success'
                radius='sm'
                className='text-lg font-medium'
                isDisabled={ cantidad >= MAX_CANTIDAD }
                onClick={() => updateQuantity(id, cantidad + 1)}
              >
                +
              </Button>
            </div>

          </div>
        </CardBody>
      </Card>
    </li>
  )
}
