import { Fragment } from 'react'

/** Convierte **texto** en <strong> con la clase indicada. */
export function Rich({ text, strongClass }: { text: string; strongClass?: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className={strongClass}>
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

/** Quita las marcas ** para usar el texto plano. */
export const plain = (text: string) => text.replace(/\*\*/g, '')
