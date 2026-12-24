
export const ValidationError = ({ message }: { message: string }) => {
  return (
    <strong className="text-red-500 ml-4 mt-1 block text-start">{message}</strong>
  )
}

