import React, { useContext, useState } from "react";
import { CartContext } from '../../../context/Cart'
import { AiFillStar, AiOutlineStar } from 'react-icons/ai'

const textoBoton = {
  idle: 'Comprar',
  loading: 'Agregando...',
  ok: 'Agregado ✓',
  error: 'Error, reintentá',
}

export const ViajesCard = ({
  tipo = 'destino',   // 'destino' | 'hotel': define qué id se manda al carrito
  id, Id,             // Soporta el mock o el Guid de C#
  url, Url,           // Soporta el mock o la API
  imageId, ImageId,   // Soporta el mock o la API
  name, Name,
  description, Description,
  price, Price
}) => {
  const { addToCart } = useContext(CartContext)
  const [estado, setEstado] = useState('idle')

  const validId = id || Id;
  const validUrl = url || Url || "countries";
  
  const validImageId = imageId || ImageId || validId; 
  
  const validName = name || Name || "";
  const validDescription = description || Description || "";
  const validPrice = price || Price || 0;

  const destinoImageUrl = `/${validUrl}/${validImageId}.jpg`;
  const capsName = validName.toUpperCase();

  const handleComprar = async () => {
    setEstado('loading')
    const item = tipo === 'hotel' ? { hotelId: validId } : { destinoId: validId }
    const ok = await addToCart(item)
    setEstado(ok ? 'ok' : 'error')
    setTimeout(() => setEstado('idle'), 1500)
  }

  return (
    <div className="grid grid-rows-[15rem_15rem_3rem] justify-start overflow-hidden rounded-[0.4rem] bg-white shadow-card transition-all duration-500 ease-[ease] hover:scale-[1.03]">
      <div>
        <img className="h-full w-full object-cover" src={destinoImageUrl} alt={validName} />
      </div>
      <div className="flex flex-col items-center justify-evenly px-2.5 text-center font-medium">
        <h3>{capsName}</h3>
        <p className="text-center font-normal text-muted"> {validDescription}</p>
        <h3>$ {validPrice}</h3>
        <div className="flex flex-nowrap">
          <span> <AiFillStar /></span>
          <span> <AiFillStar /></span>
          <span> <AiFillStar /></span>
          <span> <AiFillStar /></span>
          <span> <AiOutlineStar /></span>
        </div>
      </div>
      <div className="flex flex-col items-start overflow-hidden">
        <button 
          onClick={handleComprar}
          disabled={estado === 'loading'}
          className="m-0 h-full w-full rounded-none bg-accent-gradient bg-300% font-sans text-base font-medium text-white shadow-accent transition-all duration-[400ms] ease-in-out hover:bg-right-top disabled:cursor-wait"
        >
          { textoBoton[estado] }
        </button>
      </div>
    </div>
  );
};
